"""Adapter for the public ACE-Step v1.5 Gradio generation endpoint.
Schema observed in artifact 15611134103. No guessing or hidden endpoints.
"""
ENDPOINT = "/generation_wrapper"
# Exact names AND displayed labels: fail closed if the provider changes them.
FIELDS = {
    "selected_model": ("models", "Dropdown", "acestep-v15-xl-turbo"),
    "generation_mode": ("", "Radio", "custom"),
    "simple_query_input": ("Song Description", "Textbox", ""),
    "simple_vocal_language": ("Vocal Language (optional)", "Dropdown", "no"),
    "param_4": ("Prompt", "Textbox", None),
    "param_5": ("Lyrics", "Textbox", None),
    "param_6": ("BPM (optional)", "Number", None),
    "param_9": ("Vocal Language", "Dropdown", "no"),
    "param_14": ("Reference Audio (optional)", "Audio", None),
    "param_15": ("Audio Duration (seconds)", "Number", None),
    "param_16": ("batch size", "Number", 1),
    "param_17": ("Source Audio", "Audio", None),
    "param_18": ("Audio Codes", "Textbox", ""),
    "param_23": ("parameter_152", "Dropdown", "text2music"),
    "param_30": ("Audio Format", "Dropdown", "mp3"),
    "param_37": ("parameter_160", "Checkbox", False),
    "param_38": ("parameter_161", "Checkbox", False),
    "param_39": ("parameter_162", "Checkbox", False),
    "param_47": ("parameter_154", "Dropdown", "vocals"),
    "param_49": ("parameter_167", "Checkbox", False),
}
def build_request(api, brief, station, order):
    if order.get("paid") is not False or order.get("attempts") != 1:
        raise ValueError("Only one no-cost attempt allowed per order")
    endpoint = api.get("named_endpoints", {}).get(ENDPOINT)
    if not endpoint:
        raise RuntimeError("Public generation endpoint unavailable")
    returns = endpoint.get("returns", [])
    if not any(r.get("component") == "Audio" and "Generated Music (Sample 1)" in r.get("label","") for r in returns):
        raise RuntimeError("Expected generated audio output missing")
    params = {p["parameter_name"]:p for p in endpoint.get("parameters", [])}
    overrides = {k:v for k,(_,_,v) in FIELDS.items()}
    overrides.update(param_4=station["caption"].replace("Norwegian folk instrumental", "Norwegian folk song"),
                     param_5=brief["lyrics"],param_6=station["bpm"],param_15=order["duration_seconds"])
    for k,(label,component,_) in FIELDS.items():
        p = params.get(k)
        if not p or p.get("label") != label or p.get("component") != component:
            raise RuntimeError("Generation API schema changed: "+k)
        enum = p.get("type",{}).get("enum")
        if enum and overrides[k] not in enum:
            raise RuntimeError("Generation API option unavailable: "+k)
    for k,p in params.items():
        if k not in overrides and not p.get("parameter_has_default"):
            raise RuntimeError("Unmapped required generation parameter: "+k)
    return ENDPOINT, overrides
