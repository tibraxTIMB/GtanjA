"""Official ACE-Step v1 public Text2Music fallback.
Source: https://huggingface.co/spaces/ACE-Step/ACE-Step/blob/main/ui/components.py
Use only an exposed text-to-music endpoint with its documented inputs/outputs.
"""
def build_legacy_request(api,brief,station,order):
    if order.get("paid") is not False or order.get("attempts") != 1:
        raise ValueError("One free attempt only")
    candidates=[]
    for name,e in api.get("named_endpoints",{}).items():
        labels={str(p.get("label","")).strip().lower():p for p in e.get("parameters",[])}
        if {"tags","lyrics","audio duration"} <= labels.keys() and any(r.get("component")=="Audio" and "text2music generated audio" in str(r.get("label","")).lower() for r in e.get("returns",[])):
            candidates.append((name,e,labels))
    if len(candidates)!=1:
        raise RuntimeError("No unique official Text2Music endpoint: "+str([c[0] for c in candidates]))
    name,e,labels=candidates[0]
    required={"tags":station["caption"]+", Norwegian Nynorsk lead singing, clear natural pronunciation, no spoken intro", "lyrics":brief["lyrics"].replace("[Vers 1]","[verse]").replace("[Vers 2]","[verse]").replace("[Refreng]","[chorus]"),"audio duration":order["duration_seconds"]}
    optional={"enable audio2audio":False,"lora name or path":"none","reference audio (for audio2audio)":None,"infer steps":27,"manual seeds (default none)":"42321"}
    args={}
    for k,v in {**optional,**required}.items():
        if k not in labels: continue
        p=labels[k]
        if k in ("tags","lyrics") and p.get("component")!="Textbox":raise RuntimeError("Wrong component: "+k)
        if k=="audio duration" and p.get("component") not in ("Slider","Number"):raise RuntimeError("Wrong duration component")
        enum=p.get("type",{}).get("enum")
        if enum and v not in enum: raise RuntimeError("Unavailable value: "+k)
        args[p["parameter_name"]]=v
    for p in e.get("parameters",[]):
        k=p["parameter_name"]
        if k not in args and not p.get("parameter_has_default"):
            # Only allow known, explicitly optional audio input, never invent unknown values.
            if p.get("component")=="Audio" and "reference audio" in str(p.get("label","")).lower(): args[k]=None
            else: raise RuntimeError("Unmapped required parameter: "+k)
    return name,args
