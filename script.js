let allMovies = [];

const movieGrid = document.getElementById('movieGrid');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const languageFilter = document.getElementById('languageFilter');
const modal = document.getElementById('movieModal');
const modalBody = document.getElementById('modalBody');
const closeBtn = document.querySelector('.close-btn');

async function initialLoad() {
    const keywords = ['indonesia', 'marvel', 'action', 'horror', 'scifi'];
    try {
        movieGrid.innerHTML = '<h3>Menyiapkan koleksi film terbaik...</h3>';
        const requests = keywords.map(kw => fetch(`https://api.tvmaze.com/search/shows?q=${kw}`).then(res => res.json()));
        const results = await Promise.all(requests);

        const flatResults = results.flat();
        const uniqueMovies = [];
        const map = new Map();

        for (const item of flatResults) {
            if (!map.has(item.show.id)) {
                map.set(item.show.id, true);
                uniqueMovies.push(item);
            }
        }

        allMovies = uniqueMovies;
        applyFilter();
    } catch (error) {
        movieGrid.innerHTML = '<h3 style="color:red;">Gagal memuat data. Periksa internet Anda.</h3>';
    }
}

async function searchMovies(query) {
    try {
        movieGrid.innerHTML = `<h3>Mencari "${query}"...</h3>`;
        const response = await fetch(`https://api.tvmaze.com/search/shows?q=${query}`);
        const data = await response.json();
        allMovies = data;
        applyFilter();
    } catch (error) {
        console.error(error);
    }
}

function applyFilter() {
    const selected = languageFilter.value;
    const filtered = allMovies.filter(item => {
        if (selected === 'all') return true;
        const isLanguageMatch = item.show.language === selected;
        if (selected === 'Indonesian') {
            const isTitleMatch = item.show.name.toLowerCase().includes('indonesia');
            return isLanguageMatch || isTitleMatch;
        }
        return isLanguageMatch;
    });
    renderDisplay(filtered);
}

function renderDisplay(data) {
    movieGrid.innerHTML = '';
    if (data.length === 0) {
        movieGrid.innerHTML = '<h3 style="grid-column: 1/-1; text-align:center;">Tidak ada film ditemukan.</h3>';
        return;
    }
    data.forEach(item => {
        const show = item.show;
        const card = document.createElement('div');
        card.classList.add('movie-card');
        const img = show.image ? show.image.medium : 'https://via.placeholder.com/210x320?text=No+Poster';

        card.innerHTML = `
            <img src="${img}"> 
            <div class="card-info">
                <h3>${show.name}</h3>
                <p style="color:var(--gold);">⭐ ${show.rating.average || 'N/A'}</p>
            </div>
        `;

        card.onclick = () => {
            modalBody.innerHTML = `
                <img src="${img}" style="width:100%; border-radius:10px;">
                <div>
                    <h2 style="color:var(--accent); margin-top:0;">${show.name}</h2>
                    <p><strong>Bahasa:</strong> ${show.language}</p>
                    <p><strong>Sinopsis:</strong></p>
                    <div style="font-size:0.85rem; color:#ccc;">${show.summary || 'Tidak ada sinopsis.'}</div>
                </div>
            `;
            modal.style.display = "block";
            document.body.style.overflow = "hidden";
        };
        movieGrid.appendChild(card);
    });
}

function closeModal() {
    modal.style.display = "none";
    document.body.style.overflow = "auto";
}

searchBtn.onclick = () => { if (searchInput.value) searchMovies(searchInput.value); };

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchBtn.click();
});

languageFilter.onchange = applyFilter;
closeBtn.onclick = closeModal;
window.onclick = (e) => { if (e.target == modal) closeModal(); };

initialLoad();