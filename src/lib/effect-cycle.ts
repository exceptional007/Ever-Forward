export function createEffectCycle<T extends string>() {
  let cycle = "";
  let remaining: T[] = [];
  let lastEffect: T | undefined;

  return function nextEffect({ effects, random }: { effects: T[]; random: boolean }): T {
    const key = [random, ...effects].join(",");
    if (key !== cycle) {
      cycle = key;
      remaining = [];
      lastEffect = undefined;
    }
    if (effects.length === 1) return effects[0]!;
    if (!random) {
      const index = effects.findIndex((effect) => effect === lastEffect);
      lastEffect = effects[(index + 1) % effects.length]!;
      return lastEffect;
    }
    if (!remaining.length) remaining = [...effects];
    // Exclude the previous effect even at the start of a fresh cycle.
    const choices = remaining.filter((effect) => effect !== lastEffect);
    lastEffect = choices[Math.floor(Math.random() * choices.length)]!;
    remaining.splice(remaining.indexOf(lastEffect), 1);
    return lastEffect;
  };
}
