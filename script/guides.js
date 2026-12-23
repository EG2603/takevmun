// Encrypted guide links
const encryptedGuides = [
    "Hg/czRvbTycXI0X8b940yXePHRjLmxZEUC1fYxTV43Ue8LYDFpdd59ftlXzHM29cNbXxf+Qieodc/eNClauhyaSh0wYBLAB+BzemWZYnCUFN3B/JQ0an0O8uO+glvWoU8KqFAOcbQMCIZEKXsw==", // UNWOMEN
    "pmWmBuy3mpZF5UQIize1HPKVf9kaJCCGcxcRGPzA8KcT/x28j1V+8djntGKQ3pmGR5EpdFbgDysov8dhOYe1UoAkLE9LxU5kBF/9nuV91iEoQJ2RTdDqaNBQMouWqab8NmXXuScwh5QlJdN6hA==", // OCHA
    "ceIToAS4CROtc2xRoAu6Hsfh1bjPGgAX24I8WmyXmYzLuZvaaDgrCmLB32p4UvvezAWh4CIv8NbS4KHdX+P382fPZU9jbqLdwqU8fIvEUS5IBw/V4rJtS1eH313fHZYYN0mrJLd8Tcsg2YtjrA==", // JCC
    "H4nuJ1qnSizj1Kn51u16gCJQ8UoKHs15/m8V8NB/IlQggIkujKC5h9H1SNOu3Uci5xqg2cgBjaaYXGuJ/w/uts0ljCzQ0KYBkcGi7qYa9StmG4nTx90CVeNKCFgjgM4EReGzdwkVHgnJItjj5A==", // Saglik
    "1ZusBIQqbOVIofLfznzLRw4VY0eE1kmQhOJAg0dtdf3EHe76wKXM1sgjDwlalEw53kw/+qolsBZqwRqEplbcmkPlE13+wJrxoCyS1KdYegna5AiIrkyjORJ0BvSH0vOujz6Ak88RrT/O24vs+g==", // Guvenlik
    "O3q6bTQ354hrCdpGPvwAcy5/8Hjj+HK4StTQJkSISYFJXUF2oG/Zzgn14RNkQX1QcOK3RogcOcldLpFDEcQCKqAYNd5sT+2czbG87UwHt63BnLX8pFcNaVfyciodifq3OLmw5+CqUogBaKmjOg==", // EKOSOS
    "IJ3XHs5z1poSD/9CRdi0UGGyZTrAp3Abqubyvront04kv2Sv5t22oOwmBggvqKqA2M926uDcAI6oJ/+J4DaeN6Abn11cQhMnnIOVvz7bxjsAZad/RaWbMaa9c48mA7QY5+fDaceNc+v1dTVSqA==", // BILKU
    "cs2F+QeTv1yNdyXqIVWMZ+Cg/OwK9gWvRY++P93qo6dmS5nYGu2hbqefVUsYtm8B9CsNjIirEWfEVVugkMEZ2GsdnduHidwfNjuywCvjIdHJ3agNIMpdC2yaLjJUcOmeIyctZrMkkuUj8Im7uA==", // UMK
    "fM38vDBZkjSA4gT5sCniL3Rw8Dt9BslrrWZDJBed4UPMy0joNQQDvijiCLnxWkBuygGHAFXQQo8c4vyywy0a4CSr3m7lH57twxAEx+m4/YDtarKNB9MFN/UWZP/dtu3T281twiM12nhrDSBl+A=="  // WISTECH
];

async function checkPassword() {
    const passwordInput = document.getElementById('password-input');
    const password = passwordInput.value;

    if (!password) return;

    // Try decrypting each guide with the entered password
    for (const encrypted of encryptedGuides) {
        const url = await decryptLink(encrypted, password);
        if (url) {
            window.open(url, "_blank");
            passwordInput.value = '';
            return;
        }
    }

    alert("Geçersiz şifre!");
    passwordInput.value = '';
}


async function decryptLink(encryptedBase64, password) {
    try {
        // 1. Decode the Base64 string back into raw bytes
        const rawData = Uint8Array.from(atob(encryptedBase64), c => c.charCodeAt(0));

        // 2. Extract the salt (first 16 bytes), IV (next 12 bytes), and ciphertext (the rest)
        const salt = rawData.slice(0, 16);
        const iv = rawData.slice(16, 28);
        const ciphertext = rawData.slice(28);

        // 3. Turn the user's password into a base key
        const enc = new TextEncoder();
        const keyMaterial = await window.crypto.subtle.importKey(
        "raw",
        enc.encode(password),
        "PBKDF2",
        false,
        ["deriveKey"]
        );

        // 4. Derive the exact AES-GCM key using the extracted salt
        const key = await window.crypto.subtle.deriveKey(
            {
                name: "PBKDF2",
                salt: salt,
                iterations: 100000,
                hash: "SHA-256"
            },
            keyMaterial,
            { name: "AES-GCM", length: 256 },
            false,
            ["decrypt"]
        );

        // 5. Decrypt the data (automatically throws an error if the password is wrong)
        const decryptedBuffer = await window.crypto.subtle.decrypt(
            { name: "AES-GCM", iv: iv },
            key,
            ciphertext
        );

        // 6. Convert the decrypted bytes back into a readable URL string
        return new TextDecoder().decode(decryptedBuffer);

    } catch (err) {
        // Password was incorrect or data was tampered with
        return null;
    }
}

async function encryptLink(url, password) {
    const enc = new TextEncoder();
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const iv = window.crypto.getRandomValues(new Uint8Array(12));

    const keyMaterial = await window.crypto.subtle.importKey(
        "raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]
    );

    const key = await window.crypto.subtle.deriveKey(
        { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
        keyMaterial,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt"]
    );

    const ciphertext = new Uint8Array(await window.crypto.subtle.encrypt(
        { name: "AES-GCM", iv }, key, enc.encode(url)
    ));

    // Pack salt + iv + ciphertext into one array and convert to Base64
    const packed = new Uint8Array(salt.length + iv.length + ciphertext.length);
    packed.set(salt, 0);
    packed.set(iv, salt.length);
    packed.set(ciphertext, salt.length + iv.length);

    return btoa(String.fromCharCode(...packed));
}