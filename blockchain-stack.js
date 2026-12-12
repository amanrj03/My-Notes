(() => {
    const widget = document.getElementById("evm-stack-simulation");
    if (!widget) return;

    const instructions = Array.from(widget.querySelectorAll(".stack-instructions li"));
    const stepLabel = widget.querySelector("[data-stack-step]");
    const stack = widget.querySelector("[data-stack-values]");
    const status = widget.querySelector("[data-stack-status]");
    const next = widget.querySelector("[data-stack-next]");
    const reset = widget.querySelector("[data-stack-reset]");
    const steps = [
        { values: [], status: "Ready to execute." },
        { values: [5], status: "PUSH1 5 places 5 on the stack." },
        { values: [3, 5], status: "PUSH1 3 places 3 above 5." },
        { values: [8], status: "ADD takes 3 and 5 off the stack and pushes 8." },
    ];
    let step = 0;

    function render() {
        const current = steps[step];
        stepLabel.textContent = `Step ${step}/${instructions.length}`;
        status.textContent = current.status;
        stack.replaceChildren(...current.values.map(value => {
            const entry = document.createElement("span");
            entry.textContent = value;
            return entry;
        }));
        if (current.values.length === 0) stack.textContent = "Empty";

        instructions.forEach((instruction, index) => {
            if (index === step - 1) instruction.setAttribute("aria-current", "step");
            else instruction.removeAttribute("aria-current");
        });
        next.disabled = step >= instructions.length;
    }

    next.addEventListener("click", () => {
        if (step < instructions.length) step += 1;
        render();
    });
    reset.addEventListener("click", () => {
        step = 0;
        render();
    });
})();
