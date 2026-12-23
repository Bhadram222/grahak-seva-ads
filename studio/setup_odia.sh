#!/bin/bash
# Odia voice (AI4Bharat Indic-TTS FastPitch + HiFi-GAN, CC-BY-4.0) for Malkangiri ads.
set -e
mkdir -p /home/claude/odia_tts && cd /home/claude/odia_tts
[ -d or/fastpitch ] || { curl -sL -o or.zip https://github.com/AI4Bharat/Indic-TTS/releases/download/v1-checkpoints-release/or.zip && unzip -q or.zip && rm or.zip; }
sed -i 's#models/v1/or/#/home/claude/odia_tts/or/#g' or/fastpitch/config.json or/hifigan/config.json
pip install --break-system-packages -q torch torchaudio "coqui-tts[codec]"
cp "$(dirname "$0")/odia_say.py" /home/claude/odia_tts/
echo "Odia voice ready: python3 /home/claude/odia_tts/odia_say.py '<odia text>' female|male out.wav"
