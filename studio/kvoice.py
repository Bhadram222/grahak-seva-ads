import sherpa_onnx, numpy as np
d="/home/claude/tts_models/kokoro-multi-lang-v1_0"
_t=None
def tts():
    global _t
    if _t is None:
        kw=dict(model=f"{d}/model.onnx", voices=f"{d}/voices.bin", tokens=f"{d}/tokens.txt", data_dir=f"{d}/espeak-ng-data", dict_dir=f"{d}/dict", lexicon=f"{d}/lexicon-us-en.txt", lang='hi')
        _t=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(**kw),num_threads=2)))
    return _t
SID={"hf_alpha":31,"hf_beta":32,"hm_omega":33,"hm_psi":34}
def say(text, voice, speed=1.0):
    a=tts().generate(text,sid=SID[voice],speed=speed); return np.array(a.samples), a.sample_rate
