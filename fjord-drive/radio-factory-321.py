"""One opt-in, unauthenticated, zero-cost public Space generation attempt.
Fail closed on schema drift, quota, unavailable service or absent audio.
No secrets, paid API, repeated quota retries, or auto-publication.
"""
import json
import pathlib
import shutil
import sys
from gradio_client import Client

OUT = pathlib.Path("radio-factory-output")
brief = json.loads((OUT / "brief.json").read_text(encoding="utf-8"))
order = json.loads(pathlib.Path("fjord-drive/radio-factory-order.json").read_text(encoding="utf-8"))
station = next(s for s in brief["stations"] if s["id"] == order["station"])
space = "ACE-Music/Ace-Step-v1.5"
result = {"space": space, "station": station["id"], "status": "discovering", "paid": False}
def save():
    (OUT / "result.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
save()
def names(p):
    return str(p.get("parameter_name") or "").lower()
try:
    client = Client(space, verbose=False, download_files=str(OUT / "downloads"))
    api = client.view_api(return_format="dict", print_info=False)
    (OUT / "api.json").write_text(json.dumps(api, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
    candidates=[]
    for name, endpoint in api.get("named_endpoints", {}).items():
        ps = endpoint.get("parameters", [])
        ns = {names(p) for p in ps}
        if not ns.intersection({"lyrics", "lyric", "lyrics_text"}) or not ns.intersection({"caption", "captions", "prompt", "music_caption", "description"}):
            continue
        returns = endpoint.get("returns", [])
        if not any("audio" in str(r.get("component", "")).lower() or "audio" in str(r.get("label", "")).lower() for r in returns):
            continue
        candidates.append((name, ps))
    result["candidates"] = [n for n,_ in candidates]
    save()
    if len(candidates) != 1:
        raise RuntimeError("No uniquely identified public caption+lyrics+audio endpoint; inspect API artifact.")
    name, ps = candidates[0]
    result["endpoint"] = name
    overrides = {}
    for p in ps:
        key = names(p)
        if key in {"lyrics", "lyric", "lyrics_text"}: value = brief["lyrics"]
        elif key in {"caption", "captions", "prompt", "music_caption", "description"}: value = station["caption"].replace("Norwegian folk instrumental", "Norwegian folk song")
        elif key in {"duration", "audio_duration", "duration_seconds"}: value = 150
        elif key in {"bpm", "tempo"}: value = station["bpm"]
        elif key in {"batch_size", "batch_size_input", "num_samples"}: value = 1
        elif key in {"instrumental", "is_instrumental"}: value = False
        elif key in {"use_cot_lyrics", "rewrite_lyrics", "auto_lyrics"}: value = False
        elif key in {"use_cot_caption", "rewrite_caption"}: value = False
        elif key == "task_type": value = "text2music"
        elif key in {"audio_format", "output_format"}: value = "mp3"
        elif key in {"vocal_language", "language"}:
            # Use explicit Norwegian enum only if exposed. Otherwise preserve model default/auto.
            enum = p.get("type", {}).get("enum", [])
            choices = [v for v in ("nn", "no", "nb", "auto", "unknown") if v in enum]
            if choices: value = choices[0]
            elif p.get("parameter_has_default"): continue
            else: raise RuntimeError("Unrecognized required language selector")
        elif p.get("parameter_has_default"): continue
        else: raise RuntimeError("Required API parameter needs review: "+key)
        overrides[p["parameter_name"]] = value
    result["status"] = "submitted"
    save()
    output = client.predict(api_name=name, **overrides)
    def files(x):
        if isinstance(x, str):
            p = pathlib.Path(x)
            if len(x)<4096 and p.suffix.lower() in {".mp3",".wav",".flac",".ogg",".m4a"} and p.is_file():
                yield p
        elif isinstance(x, dict):
            for v in x.values(): yield from files(v)
        elif isinstance(x, (list,tuple)):
            for v in x: yield from files(v)
    found = list(dict.fromkeys(files(output)))
    if not found: raise RuntimeError("Provider returned no downloaded audio file")
    src = found[0]
    if src.stat().st_size < 16000: raise RuntimeError("Audio file unexpectedly short")
    dest = OUT / ("tanja-"+station["id"]+"-candidate"+src.suffix.lower())
    shutil.copyfile(src, dest)
    result.update(status="audio_returned_review_required",file=dest.name,bytes=dest.stat().st_size)
    save()
    print("VOCAL PILOT: AUDIO RETURNED. Listen and verify lyrics, vocal and usage rights before release.")
except Exception as exc:
    result.update(status="blocked",error=type(exc).__name__+": "+str(exc)[:2000])
    save()
    print("VOCAL PILOT BLOCKED:",result["error"],file=sys.stderr)
    sys.exit(1)
