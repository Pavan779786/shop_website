const bcrypt = require("bcrypt");

async function reset() {
    const password = "Yashwanth@Gold2026!";
    const hash = await bcrypt.hash(password, 12);

    console.log("New password hash:");
    console.log(hash);
}

reset();