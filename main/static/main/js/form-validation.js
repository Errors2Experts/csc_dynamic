document.addEventListener('DOMContentLoaded', function () {

    // Exact same email pattern as the contact page
    var EMAIL_REGEX = /^[A-Za-z0-9]+([._%+-][A-Za-z0-9]+)*@([A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?\.)+(com|in|org|net|edu|gov|info|biz|io|co|us|uk|ai)$/i;

    var LIMITS = {
        name:   { max: 40, msg: 'Invalid: maximum 40 characters allowed' },
        mobile: { max: 10, msg: 'Invalid: only 10 digits allowed' }
    };

    // Characters removed while typing (same as contact page)
    var FILTERS = {
        email: /[^A-Za-z0-9@._%+-]/g
    };

    var rules = {
        name: function (v, final) {
            if (!/^[A-Za-z .]*$/.test(v)) return 'Invalid: only letters, spaces and dots allowed';
            if (final && v.length > 0 && v.length < 3) return 'Invalid: minimum 3 characters';
            return '';
        },

        mobile: function (v) {
            if (v === '') return '';
            if (!/^\d*$/.test(v)) return 'Invalid: digits only';
            if (!/^[6-9]/.test(v)) return 'Invalid: Indian mobile must start with 6, 7, 8 or 9';
            if (v.length < 10) return 'Invalid: enter all 10 digits (now ' + v.length + ')';
            return '';
        },

        // Exact same checks and messages as the contact page validateEmail()
        email: function (v) {
            if (v === '') return '';
            if (v.indexOf('@') === -1) return 'Email must contain @';
            if ((v.match(/@/g) || []).length > 1) return 'Only one @ is allowed';
            if (/^@/.test(v) || /^[._%+-]/.test(v)) return 'Enter letters or numbers before @';
            if (/@$/.test(v) || /@[^A-Za-z0-9]/.test(v)) return 'Enter your domain name after @ (e.g. gmail)';
            if (!/@[^@]*\.[^@]*$/.test(v)) return 'Add a dot after the domain (e.g. gmail.com)';
            if (!EMAIL_REGEX.test(v)) return 'Email must end with .com, .in, .co.in, .edu.in, .org, .net etc.';
            return '';
        }
    };

    var checks = [];

    document.querySelectorAll('[data-validate]').forEach(function (input) {
        var type = input.getAttribute('data-validate');
        if (!rules[type]) return;

        input.removeAttribute('maxlength');

        var msg = document.createElement('p');
        msg.className = 'form-inline-error';
        msg.setAttribute('role', 'alert');
        input.insertAdjacentElement('afterend', msg);

        function show(err) {
            msg.textContent = err;
            input.classList.toggle('form-invalid', err !== '');
        }

        function check(final) {
            var err = rules[type](input.value.trim(), final);
            show(err);
            input.setCustomValidity(err);
            return err === '';
        }

        input.addEventListener('input', function () {
            if (FILTERS[type]) {
                var clean = input.value.replace(FILTERS[type], '');
                if (clean !== input.value) input.value = clean;
            }

            var limit = LIMITS[type];
            var hitLimit = false;

            if (limit && input.value.length > limit.max) {
                input.value = input.value.slice(0, limit.max);
                hitLimit = true;
            }

            var ok = check(false);
            if (hitLimit && ok) show(limit.msg);
        });

        input.addEventListener('blur', function () { check(true); });
        checks.push({ form: input.form, run: function () { return check(true); } });
    });

    document.querySelectorAll('form').forEach(function (form) {
        form.addEventListener('submit', function (e) {
            var allOk = true;
            checks.forEach(function (c) {
                if (c.form === form && !c.run()) allOk = false;
            });
            if (!allOk) e.preventDefault();
        });
    });
});