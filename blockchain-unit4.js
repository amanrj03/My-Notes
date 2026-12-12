(() => {
    const old = document.documentElement.dataset.notesEdition === "old";
    document.querySelector(old ? ".unit4-edition-old" : ".unit4-edition-new")
        ?.setAttribute("aria-current", "page");

    const examples = {
        revision(widget) {
            const boxes = [...widget.querySelectorAll("input[type=checkbox]")];
            const output = widget.querySelector("[data-revised]");
            const update = () => {
                output.textContent = `${boxes.filter(box => box.checked).length}/${boxes.length} revised`;
            };
            widget.addEventListener("change", update);
        },
        bloom(widget) {
            const bits = [...widget.querySelectorAll("[data-bit]")];
            const probe = widget.querySelector("[data-probe]");
            const result = widget.querySelector("[data-result]");
            let inserted = false;
            function update() {
                for (const bit of bits) {
                    const set = inserted && ["2", "7"].includes(bit.dataset.bit);
                    bit.textContent = set ? "1" : "0";
                    bit.toggleAttribute("data-set", set);
                }
                result.textContent = inserted && probe.value !== "B"
                    ? probe.value === "C"
                        ? "Possibly present. C is a false positive because it shares A’s hash positions."
                        : "Possibly present. Both required bits are one."
                    : "Definitely not present. At least one required bit is zero.";
            }
            widget.querySelector("[data-insert]").addEventListener("click", () => {
                inserted = true;
                update();
            });
            widget.querySelector("[data-reset]").addEventListener("click", () => {
                inserted = false;
                probe.value = "A";
                update();
            });
            probe.addEventListener("change", update);
        },
        lightning(widget) {
            let aman = 100;
            let count = 0;
            const buttons = [...widget.querySelectorAll("[data-payment]")];
            function update() {
                widget.querySelector("[data-aman]").textContent = `${(aman / 100).toFixed(2)} BTC`;
                widget.querySelector("[data-bob]").textContent = `${((200 - aman) / 100).toFixed(2)} BTC`;
                widget.querySelector("[data-count]").textContent = count;
                widget.querySelector(".unit4-split").style.setProperty("--share", `${aman / 2}%`);
                for (const button of buttons) {
                    const balance = aman - Number(button.dataset.payment);
                    button.disabled = balance < 0 || balance > 200;
                }
            }
            for (const button of buttons) {
                button.addEventListener("click", () => {
                    aman -= Number(button.dataset.payment);
                    count += 1;
                    update();
                });
            }
            widget.querySelector("[data-reset]").addEventListener("click", () => {
                aman = 100;
                count = 0;
                update();
            });
        },
        segwit(widget) {
            const base = widget.querySelector("[data-base]");
            const witness = widget.querySelector("[data-witness]");
            function update() {
                const b = base.valueAsNumber;
                const w = witness.valueAsNumber;
                const weight = 4 * b + w;
                const values = {
                    "base-label": `${b} bytes`,
                    "witness-label": `${w} bytes`,
                    total: `${b + w} bytes`,
                    weight: `${weight} WU`,
                    virtual: `${Math.ceil(weight / 4)} vB`,
                    capacity: Math.floor(4000000 / weight).toLocaleString("en-IN"),
                    formula: `Weight = 4(${b}) + ${w} = ${weight}`,
                };
                for (const [key, value] of Object.entries(values)) {
                    widget.querySelector(`[data-${key}]`).textContent = value;
                }
                widget.querySelector(".unit4-split").style.setProperty("--share", `${400 * b / weight}%`);
            }
            widget.addEventListener("input", update);
            widget.querySelector("[data-reset]").addEventListener("click", () => {
                base.value = 200;
                witness.value = 150;
                update();
            });
        },
        trade(widget) {
            const ask = 6002000;
            const type = widget.querySelector("[data-type]");
            const limit = widget.querySelector("[data-limit]");
            const quantity = widget.querySelector("[data-quantity]");
            function update() {
                const market = type.value === "market";
                const executable = market || limit.valueAsNumber >= ask;
                const amount = quantity.valueAsNumber;
                widget.querySelector("[data-limit-field]").hidden = market;
                widget.querySelector("[data-quantity-label]").textContent = `${amount.toFixed(2)} BTC`;
                widget.querySelector("[data-value]").textContent = executable
                    ? `₹${Math.round(amount * ask).toLocaleString("en-IN")}`
                    : "—";
                widget.querySelector("[data-trade-state]").textContent = executable
                    ? "Executable against the available ask"
                    : "Waiting for an ask at or below the limit price";
            }
            widget.addEventListener("input", update);
            widget.addEventListener("change", update);
        },
    };

    document.querySelectorAll("[data-widget]").forEach(widget => examples[widget.dataset.widget]?.(widget));
})();
