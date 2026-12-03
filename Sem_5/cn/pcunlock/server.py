import asyncio, json, os, time, secrets, base64
import websockets
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.exceptions import InvalidSignature

PAIR_FILE = "paired_phone.der"
PORT = 8765
PAIR_TOKEN = secrets.token_hex(4)          # shown to the user, one-time use
b64 = lambda b: base64.b64encode(b).decode()
unb64 = lambda s: base64.b64decode(s)

def new_challenge():
    return os.urandom(32) + int(time.time()).to_bytes(8, "big")

def verify(pub, challenge, sig, max_age=30):
    ts = int.from_bytes(challenge[32:], "big")
    if time.time() - ts > max_age:
        return False
    try:
        pub.verify(sig, challenge, ec.ECDSA(hashes.SHA256()))
        return True
    except InvalidSignature:
        return False

def load_phone_key():
    if not os.path.exists(PAIR_FILE):
        return None
    return serialization.load_der_public_key(open(PAIR_FILE, "rb").read())

async def handler(ws):
    global PAIR_TOKEN
    msg = json.loads(await ws.recv())

    # ---- Pairing ----
    if msg["type"] == "PAIR_REQUEST":
        if msg["token"] != PAIR_TOKEN:
            await ws.send(json.dumps({"type": "PAIR_RESULT", "ok": False}))
            return
        open(PAIR_FILE, "wb").write(unb64(msg["phone_pubkey"]))
        PAIR_TOKEN = None                  # token can't be reused
        print("[+] Phone paired.")
        await ws.send(json.dumps({"type": "PAIR_RESULT", "ok": True}))
        return

    # ---- Unlock ----
    if msg["type"] == "HELLO":
        pub = load_phone_key()
        if pub is None:
            return
        ch = new_challenge()
        await ws.send(json.dumps({"type": "CHALLENGE", "nonce": b64(ch)}))
        try:
            resp = json.loads(await asyncio.wait_for(ws.recv(), 30))
        except asyncio.TimeoutError:
            print("[-] Timeout"); return
        if resp["type"] == "RESPONSE" and verify(pub, ch, unb64(resp["sig"])):
            print("[+] UNLOCK APPROVED")   # later: signal the credential provider
        else:
            print("[-] UNLOCK DENIED")

async def main():
    if PAIR_TOKEN:
        print("Pairing token:", PAIR_TOKEN)
    async with websockets.serve(handler, "0.0.0.0", PORT):
        print(f"Listening on port {PORT}")
        await asyncio.Future()

asyncio.run(main())