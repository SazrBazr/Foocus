document.addEventListener('DOMContentLoaded', () => {
    const showPassBtn = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');
    
    showPassBtn.addEventListener('click', () => {
        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            showPassBtn.textContent = 'Hide';
            showPassBtn.src = '../eye.png';
        } else {
            passwordInput.type = 'password';
            showPassBtn.textContent = 'Show';
            showPassBtn.src = '../hidden.png';
        }
    }); 
});