import sys, os; sys.path.insert(0, "/home/claude/odia_tts")
from odia_say import say
import soundfile as sf
os.makedirs("vo", exist_ok=True)
L = [("female", "ମାଲକାନଗିରି ବାସୀଙ୍କ ପାଇଁ, ଗ୍ରାହକ ସେବା!"),
     ("female", "ଭାଇ, ଆପରେ ଅର୍ଡର କେମିତି କରିବି?"),
     ("male", "ବହୁତ ସହଜ ଅପା! ତିନୋଟି ଷ୍ଟେପ୍ ଦେଖନ୍ତୁ।"),
     ("male", "ପ୍ରଥମେ, ଗ୍ରାହକ ସେବା ଆପ୍ ଡାଉନଲୋଡ୍ କରନ୍ତୁ।"),
     ("male", "ଦୁଇ, ଯାହା ଦରକାର, ବାଛନ୍ତୁ।"),
     ("male", "ତିନି, ଅର୍ଡର କରନ୍ତୁ। ପଇସା ଡେଲିଭରି ବେଳେ।"),
     ("female", "ମାଲକାନଗିରିରେ, ଜିନିଷ ସିଧା ଘର ଦୁଆରେ!"),
     ("male", "ନମସ୍କାର ଅପା! ଡେଲିଭରି କୋଡ୍ କୁହନ୍ତୁ।"),
     ("female", "ଛଅ, ଏକ, ଚାରି, ଆଠ।"),
     ("female", "ସତରେ, ବହୁତ ସହଜ!"),
     ("male", "ଗ୍ରାହକ ସେବା ଚ୍ୟାନେଲକୁ ସବସ୍କ୍ରାଇବ କରନ୍ତୁ!"),
     ("female", "ଗୁଗଲ୍ ପ୍ଲେ ଆଉ ଆପ୍ ଷ୍ଟୋରରୁ, ଆଜି ହିଁ ଡାଉନଲୋଡ୍ କରନ୍ତୁ!")]
for i, (sp, t) in enumerate(L):
    say(t, sp, f"vo/s{i:02d}.wav"); d, r = sf.read(f"vo/s{i:02d}.wav"); print(i, round(len(d) / r, 2), flush=True)
