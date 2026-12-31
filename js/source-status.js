(function () {
    const sources = {
        gji: document.getElementById('gji-source-status'),
        kn: document.getElementById('kn-source-status'),
        rpe: document.getElementById('rpe-source-status')
    };

    Object.values(sources).forEach(function (element) {
        element.textContent = 'Nalaganje...';
    });

    fetch('https://api.level2.si/export/source-status')
        .then(function (response) {
            if (!response.ok) {
                throw new Error('Source status request failed: HTTP ' + response.status);
            }
            return response.json();
        })
        .then(function (data) {
            Object.keys(sources).forEach(function (source) {
                const statusSource = source === 'rpe' ? 'kn' : source;
                const value = data && data[statusSource] && data[statusSource].source_status_date;
                const date = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
                    ? new Date(value + 'T00:00:00Z')
                    : null;

                if (!date || isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
                    sources[source].textContent = '-';
                    console.error('Invalid or missing source status date for ' + source, value);
                    return;
                }

                sources[source].textContent = date.getUTCDate() + '.' +
                    (date.getUTCMonth() + 1) + '.' + date.getUTCFullYear();
            });
        })
        .catch(function (error) {
            Object.values(sources).forEach(function (element) {
                element.textContent = '-';
            });
            console.error('Unable to load source status', error);
        });
}());
