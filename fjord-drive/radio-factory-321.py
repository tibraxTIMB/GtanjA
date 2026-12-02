"""One opt-in, unauthenticated, zero-cost public Space generation attempt.
Fail closed on schema drift, quota, unavailable service or absent audio.
No secrets, paid API, repeated quota retries, or auto-publication.
"""
import json
import pathlib
import shutil
import subprocess
import hashlib
import sys
from gradio_client import Client

OUT = pathlib.Path("radio-factory-output")
brief = json.loads((OUT / "brief.json").read_text(encoding="utf-8"))
order = json.loads(pathlib.Path("fjord-drive/radio-factory-order.json").read_text(encoding="utf-8"))
station = next(s for s in brief["stations"] if s["id"] == order["station"])
space = order.get("space", "ACE-Music/Ace-Step-v1.5")
result = {"space": space, "station": station["id"], "status": "discovering", "paid": False}
def save():
    (OUT / "result.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
save()
def names(p):
    return str(p.get("parameter_name") or "").lower()
try:
    if space not in {"ACE-Music/Ace-Step-v1.5","ACE-Step/ACE-Step"} or order.get("paid") is not False or order.get("attempts") != 1:
        raise RuntimeError("Unapproved provider or cost policy")
    client = Client(space, verbose=False, download_files=str(OUT / "downloads"))
    api = client.view_api(return_format="dict", print_info=False)
    (OUT / "api.json").write_text(json.dumps(api, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
    if space=="ACE-Step/ACE-Step":
        from radio_factory_legacy_323 import build_legacy_request
        name, overrides = build_legacy_request(api,brief,station,order)
        result.update(endpoint=name,model="ACE-Step v1",vocal_language="Nynorsk prompt",duration_requested=order["duration_seconds"],batch_size=1)
    else:
        from radio_factory_adapter_322 import build_request
        name, overrides = build_request(api,brief,station,order)
        result.update(endpoint=name,model=overrides["selected_model"],vocal_language=overrides["param_9"],duration_requested=overrides["param_15"],batch_size=overrides["param_16"])
    (OUT / "request.json").write_text(json.dumps(overrides,ensure_ascii=False,indent=2),encoding="utf-8")
    print("VOCAL PILOT: verified public generation endpoint",name,"model",result["model"],flush=True)
    result["status"] = "submitted"
    save()
    output = client.predict(api_name=name, **overrides)
    (OUT / 'response-summary.json').write_text(json.dumps(output,ensure_ascii=False,indent=2,default=str),encoding='utf-8')
    print('VOCAL PILOT: provider returned response',flush=True)
    def files(x):
        if isinstance(x, str) and len(x)<1024:
            p = pathlib.Path(x)
            if len(x)<1024 and p.suffix.lower() in {".mp3",".wav",".flac",".ogg",".m4a"} and p.is_file():
                yield p
        elif isinstance(x, dict):
            for v in x.values(): yield from files(v)
        elif isinstance(x, (list,tuple)):
            for v in x: yield from files(v)
    found = list(dict.fromkeys(files(output)))
    if not found:
        details = str(output)
        if "not fully initialized" in details.lower():
            raise RuntimeError("Provider model is not initialized; no public initialization API")
        raise RuntimeError("Provider returned no audio: "+details[:1200])
    downloads=(OUT/"downloads").resolve()
    found=[p for p in found if p.resolve().is_relative_to(downloads)]
    if not found: raise RuntimeError("No candidate inside download directory")
    src = found[0]
    if src.stat().st_size < 16000: raise RuntimeError("Audio file unexpectedly short")
    dest = OUT / ("tanja-"+station["id"]+"-candidate.mp3")
    subprocess.run(["ffmpeg","-v","error","-y","-i",str(src),"-vn","-codec:a","libmp3lame","-b:a","192k",str(dest)],check=True,timeout=60)
    probe = subprocess.run(["ffprobe","-v","error","-show_format","-show_streams","-of","json",str(dest)],capture_output=True,text=True,check=True,timeout=30)
    media = json.loads(probe.stdout)
    duration = float(media.get("format",{}).get("duration",0))
    if not any(s.get("codec_type")=="audio" for s in media.get("streams",[])) or duration<90:
        raise RuntimeError("Returned file is not a full-length audio candidate")
    result.update(status="audio_returned_review_required",file=dest.name,bytes=dest.stat().st_size,duration_seconds=duration,sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),lyrics_verified=False,vocals_verified=False,rights_verified=False)
    (OUT/"audio-probe.json").write_text(probe.stdout,encoding="utf-8")
    save()
    print("VOCAL PILOT: AUDIO RETURNED. Listen and verify lyrics, vocal and usage rights before release.")
except Exception as exc:
    result.update(status="blocked",error=type(exc).__name__+": "+str(exc)[:2000])
    save()
    print("VOCAL PILOT BLOCKED:",result["error"],file=sys.stderr)
    sys.exit(1)
