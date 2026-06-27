window._authPromise = (async () => {

    try {

        const user = await AuthAPI.me();

        const el = document.getElementById("nav-usuario");

        if (el) {

            el.innerHTML = `
                <span>Bem-vindo, <strong>${user.nome}</strong></span>

                <button
                    id="btn-logout"
                    class="btn-logout"
                    onclick="logout()">

                    Sair

                </button>
            `;

        }

        window._usuarioLogado = user;

        return user;

    } catch (erro) {

        window.location.href = "/login.html";

        return null;

    }

})();

async function logout() {

    if (!confirm("Deseja realmente sair da sua conta?")) {
        return;
    }

    await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include"
    });

    window.location.href = "/login.html";

}