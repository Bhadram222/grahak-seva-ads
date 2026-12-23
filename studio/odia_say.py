import sys, os
from TTS.utils.synthesizer import Synthesizer
D="/home/claude/odia_tts/or"
_s=None
def synth():
    global _s
    if _s is None:
        _s=Synthesizer(tts_checkpoint=f"{D}/fastpitch/best_model.pth", tts_config_path=f"{D}/fastpitch/config.json",
                       tts_speakers_file=f"{D}/fastpitch/speakers.pth", vocoder_checkpoint=f"{D}/hifigan/best_model.pth",
                       vocoder_config=f"{D}/hifigan/config.json", use_cuda=False)
    return _s
def say(text, speaker="female", out="out.wav"):
    s=synth(); wav=s.tts(text, speaker_name=speaker); s.save_wav(wav, out); return out
if __name__=="__main__":
    say(sys.argv[1], sys.argv[2], sys.argv[3])
