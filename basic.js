function combSort(input) {
  let gap = input.length;
  let swaps = true;

  while (gap > 1 || swaps) {
    // Shrink the gap for the next comb
    gap = Math.floor(gap / 1.25);
    if (gap < 1) {
      gap = 1;
    }

    let i = 0;
    swaps = false;

    // A single "comb" over the input list
    while (i + gap < input.length) {
      if (input[i] > input[i + gap]) {
        const temp = input[i];
        input[i] = input[i + gap];
        input[i + gap] = temp;
        swaps = true;
      }
      i++;
    }
  }

  return input;
}
