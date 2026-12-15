(() => {
    const mod = (a, n) => (a % n + n) % n;
    function power(base, exponent, modulus) {
        let result = 1n;
        for (base = mod(base, modulus); exponent > 0n; exponent >>= 1n) {
            if (exponent & 1n) result = result * base % modulus;
            base = base * base % modulus;
        }
        return result;
    }

    function inverse(a, n) {
        let [r, remainder] = [n, mod(a, n)];
        let [coefficient, next] = [0n, 1n];
        while (remainder) {
            const q = r / remainder;
            [r, remainder] = [remainder, r - q * remainder];
            [coefficient, next] = [next, coefficient - q * next];
        }
        if (r !== 1n) throw new Error("The values must be coprime to compute a modular inverse.");
        return mod(coefficient, n);
    }

    function requireValue(condition, message) {
        if (!condition) throw new Error(message);
    }

    function prime(n) {
        if (n < 2n || n > 1000000n) return false;
        for (let f = 2n; f * f <= n; f += 1n) {
            if (n % f === 0n) return false;
        }
        return true;
    }

    function group(p, g) {
        requireValue(prime(p) && p > 2n, "Enter an odd prime p up to 1,000,000.");
        requireValue(g > 1n && g < p, "Enter a primitive root g between 2 and p − 1.");
        const order = p - 1n;
        let remaining = order;
        for (let factor = 2n; factor * factor <= remaining; factor += 1n) {
            if (remaining % factor !== 0n) continue;
            requireValue(power(g, order / factor, p) !== 1n, "g must be a primitive root modulo p.");
            while (remaining % factor === 0n) remaining /= factor;
        }
        requireValue(remaining === 1n || power(g, order / remaining, p) !== 1n,
            "g must be a primitive root modulo p.");
    }

    function rsa([p, q, e, message], signing = false) {
        requireValue(prime(p) && prime(q) && p !== q,
            "Enter two distinct primes, each at most 1,000,000.");
        const n = p * q;
        const phi = (p - 1n) * (q - 1n);
        requireValue(e > 1n && e < phi, "The public exponent must satisfy 1 < e < φ(n).");
        requireValue(message >= 0n && message < n, "The message must satisfy 0 ≤ M < n.");
        const d = inverse(e, phi);
        const encoded = power(message, signing ? d : e, n);
        const decoded = power(encoded, signing ? e : d, n);
        return signing ? [n, phi, d, encoded, decoded, `Valid signature: (${message}, ${encoded})`]
            : [n, phi, d, encoded, decoded];
    }

    const calculators = {
        dh([p, g, a, b]) {
            group(p, g);
            requireValue(a >= 1n && a <= p - 2n && b >= 1n && b <= p - 2n,
                "Private exponents must be between 1 and p − 2.");
            const [A, B] = [power(g, a, p), power(g, b, p)];
            return [A, B, power(B, a, p)];
        },
        rsa,
        signature(values) { return rsa(values, true); },
        elgamal([p, g, x, k, message]) {
            group(p, g);
            requireValue(x >= 1n && x <= p - 2n && k >= 1n && k <= p - 2n,
                "x and k must be between 1 and p − 2.");
            requireValue(message >= 1n && message < p, "The message must satisfy 1 ≤ M < p.");
            const y = power(g, x, p);
            const c1 = power(g, k, p);
            const c2 = message * power(y, k, p) % p;
            const secret = power(c1, x, p);
            const inv = inverse(secret, p);
            return [y, `(${c1}, ${c2})`, secret, inv, c2 * inv % p];
        },
    };

    for (const widget of document.querySelectorAll("[data-crypto-calculator]")) {
        const inputs = [...widget.querySelectorAll("input")];
        const outputs = [...widget.querySelectorAll("output")];
        const error = widget.querySelector("[data-input-error]");
        const update = () => {
            try {
                const values = inputs.map(input => {
                    const text = input.value.trim();
                    requireValue(/^\d{1,13}$/.test(text), "Enter a whole number in each field (up to 13 digits).");
                    return BigInt(text);
                });
                const valuesOut = calculators[widget.dataset.cryptoCalculator](values);
                outputs.forEach((output, i) => { output.textContent = valuesOut[i]; });
                error.textContent = "";
            } catch (failure) {
                outputs.forEach(output => { output.textContent = "—"; });
                error.textContent = failure.message;
            }
        };
        widget.addEventListener("input", update);
        for (const preset of widget.querySelectorAll("[data-preset]")) {
            preset.addEventListener("click", () => {
                preset.dataset.preset.split(",").forEach((value, i) => { inputs[i].value = value; });
                update();
            });
        }
        update();
    }

    for (const widget of document.querySelectorAll("[data-security-calculator]")) {
        const update = () => {
            const bits = Number(widget.querySelector("input:checked").value);
            const key = widget.querySelector("input[name=key-size]:checked");
            widget.querySelectorAll("[data-exponent]").forEach(output => {
                const powers = { full: bits, half: bits / 2, key: Number(key?.value) };
                output.textContent = powers[output.dataset.exponent];
            });
            widget.querySelector("[data-bytes]").textContent = bits / 8;
        };
        widget.addEventListener("change", update);
        update();
    }

    for (const quiz of document.querySelectorAll(".crypto-quiz")) {
        const questions = [...quiz.querySelectorAll("[data-answer]")];
        const score = quiz.querySelector("[data-score]");
        function update() {
            let correct = 0;
            let attempted = 0;
            for (const question of questions) {
                const picked = question.querySelector("input:checked");
                const feedback = question.querySelector("[data-feedback]");
                question.querySelectorAll("label").forEach(label => label.removeAttribute("data-result"));
                feedback.textContent = "";
                if (!picked) continue;
                attempted += 1;
                const right = question.querySelector(`input[value="${question.dataset.answer}"]`);
                const isCorrect = picked === right;
                correct += Number(isCorrect);
                picked.closest("label").dataset.result = isCorrect ? "correct" : "incorrect";
                right.closest("label").dataset.result = "correct";
                feedback.textContent = isCorrect ? "Correct." : `Incorrect. Correct answer: ${right.closest("label").textContent.trim()}`;
            }
            score.textContent = `${correct} / ${questions.length} correct · ${attempted} attempted`;
        }
        quiz.addEventListener("change", update);
        quiz.addEventListener("reset", () => requestAnimationFrame(update));
    }
})();
