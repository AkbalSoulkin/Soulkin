// AJNA — samengestelde yin/yang-hexagrammen
// Volgorde van eerste verschijning vanaf 24/11.

const ajnaHexagramPages = Object.fromEntries([
  "011101", "001000", "101111", "011010", "111101", "110000", "010111", "100010",
  "000111", "010001", "001100", "101011", "011110", "000101", "000000", "001111",
  "101010", "111001", "110100", "010011", "100110", "111000", "110111", "010010",
  "100100", "000001", "011100", "001011", "101110", "100101", "001010", "101101",
  "011001", "111100", "110011", "010110", "011000", "111111", "110010", "100001",
  "000100", "001110", "010101", "100000", "101001", "111011", "110110", "001101",
  "101000", "011111", "111010", "000011", "000110", "110101", "010000", "100111",
  "000010", "001001", "101100", "011011", "111110", "110001", "010100", "100011"
].map(code => [code, code]));

function getAjnaHexagramCode(
  currentNight,
  currentTone,
  currentSeal
){

  if (
    !Number.isInteger(currentNight) ||
    currentNight < 1 ||
    currentNight > 9 ||
    !Number.isInteger(currentTone) ||
    currentTone < 1 ||
    currentTone > 13 ||
    !Number.isInteger(currentSeal) ||
    currentSeal < 0 ||
    currentSeal > 19
  ) return "";

  const dayBits = [
    "01", "11", "10", "00"
  ][currentSeal % 4];

  const nightBits = [
    "0",
    "001",
    "101",
    "011",
    "111",
    "110",
    "010",
    "100",
    "000"
  ];

  const toneBits = [
    "101",
    "000",
    "111",
    "010",
    "101",
    "000",
    "111",
    "010",
    "1",
    "001",
    "100",
    "011",
    "110"
  ];

  const yin = currentNight === 1
    ? "0" + dayBits
    : nightBits[currentNight - 1];

  const yang = currentTone === 9
    ? "1" + dayBits
    : toneBits[currentTone - 1];

  return yin + yang;
}