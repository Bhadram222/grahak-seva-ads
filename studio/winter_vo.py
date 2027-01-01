import sys, os; sys.path.insert(0, "/home/claude/odia_tts")
from odia_say import say
import soundfile as sf
os.makedirs("vo", exist_ok=True)
L = [("female", "ମାଲକାନଗିରିରେ ଆଜି ବହୁତ ଥଣ୍ଡା!"),
     ("female", "ଆଜି ବଜାର ଯିବି ନାହିଁ, ଗ୍ରାହକ ସେବାରେ ଅର୍ଡର କରିବି।"),
     ("female", "ଚା ପତି, କ୍ଷୀର, ଅଦା, ପାଉଁରୁଟି।"),
     ("female", "ପଇସା ଡେଲିଭରି ବେଳେ ଦେବି।"),
     ("male", "ଥଣ୍ଡାରେ ବି, ଗ୍ରାହକ ସେବା ଆପଣଙ୍କ ଦୁଆରେ!"),
     ("male", "ନମସ୍କାର ଅପା! ଡେଲିଭରି କୋଡ୍ କୁହନ୍ତୁ।"),
     ("female", "ଦୁଇ, ସାତ, ପାଞ୍ଚ, ନଅ।"),
     ("female", "ବାଃ! ଏବେ ଘରେ ବସି ଗରମ ଚା!"),
     ("male", "ଗ୍ରାହକ ସେବା ଚ୍ୟାନେଲକୁ ସବସ୍କ୍ରାଇବ କରନ୍ତୁ!"),
     ("female", "ଗୁଗଲ୍ ପ୍ଲେ ଆଉ ଆପ୍ ଷ୍ଟୋରରୁ, ଆଜି ହିଁ ଡାଉନଲୋଡ୍ କରନ୍ତୁ!")]
for i, (sp, t) in enumerate(L):
    say(t, sp, f"vo/w{i:02d}.wav"); d, r = sf.read(f"vo/w{i:02d}.wav"); print(i, round(len(d) / r, 2), flush=True)
