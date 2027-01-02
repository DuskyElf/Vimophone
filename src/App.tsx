import { createEffect, createMemo, onSettled, type Component } from "solid-js";
import { createStore } from "solid-js";
import Keyboard, { Key, KeyStates } from "./components/Keyboard";
import { notes, playNote, ReleaseHandle } from "./synth";
import GithubRibbon from "./components/GithubRibbon";

let audioContext: AudioContext;
const initAudioContext = () => {
  if (!audioContext) {
    audioContext = new AudioContext();
    window.removeEventListener("mousedown", initAudioContext);
    window.removeEventListener("keydown", initAudioContext);
  }
};
window.addEventListener("mousedown", initAudioContext);
window.addEventListener("keydown", initAudioContext);

const App: Component = () => {
  const activeKeys: Key[] = [
    "C",
    "D",
    "E",
    "F",
    "G",
    "A",
    "B",
    "U",
    "J",
    "O",
    "L",
    ".",
    " ",
  ];
  const isActiveKey = (key: string): key is Key => {
    return activeKeys.includes(key as Key);
  };

  const [keyStates, setKeyStates] = createStore<KeyStates>(
    Object.fromEntries(activeKeys.map((k) => [k, "released"])),
  );

  onSettled(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;

      const key = e.key.toUpperCase();
      if (isActiveKey(key))
        setKeyStates((state) => {
          state[key] = "pressed";
        });
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.repeat) return;

      const key = e.key.toUpperCase();
      if (isActiveKey(key))
        setKeyStates((state) => {
          state[key] = "released";
        });
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  });

  let handle: Partial<Record<Key, ReleaseHandle>> = {};

  const transpose = createMemo(() => {
    let value = 0;
    if (keyStates["J"] === "pressed") value -= 1;
    if (keyStates["U"] === "pressed") value += 1;
    return value;
  });

  const octave = createMemo(() => {
    let value = 4;
    if (keyStates["L"] === "pressed") value -= 1;
    if (keyStates["O"] === "pressed") value += 1;
    if (keyStates["."] === "pressed") value -= 2;
    return value;
  });

  notes.forEach((key) => {
    createEffect(
      () => keyStates[key],
      (state) => {
        if (state === "pressed") {
          handle[key] = playNote(audioContext, key, {
            octave: octave(),
            transpose: transpose(),
          });
        } else {
          handle[key]?.release();
        }
      },
    );
  });

  return (
    <>
      <GithubRibbon repo="DuskyElf/vimophone" />
      <div class="flex h-screen items-center justify-center">
        <Keyboard keyStates={keyStates} setKeyStates={setKeyStates} />
      </div>
    </>
  );
};

export default App;
