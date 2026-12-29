export function parseHex(value) {
    if (!/^#[0-9a-fA-F]{6}$/.test(value))
        return [1, 1, 1];
    return [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16) / 255);
}

export function validHex(value) {
    return /^#[0-9a-fA-F]{6}$/.test(value);
}
