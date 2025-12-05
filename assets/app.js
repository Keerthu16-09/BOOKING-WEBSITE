const bookedSeats = ['A2', 'A3', 'B6', 'C4', 'D1', 'E8'];

const movieSamples = [
  {
    title: 'Oppenheimer',
    poster: 'https://image.tmdb.org/t/p/w500/8GxvSvVv8Uc6f2khK9l9Pmz4hC3.jpg',
    rating: 9.1,
    genre: ['Drama', 'History'],
    runtime: '3h',
    release: '2023'
  },
  {
    title: 'Mission: Impossible – Dead Reckoning',
    poster: 'https://image.tmdb.org/t/p/w500/NNxYkU70HPurnNCSiCjYAmacwm.jpg',
    rating: 8.4,
    genre: ['Action', 'Thriller'],
    runtime: '2h 43m',
    release: '2023'
  },
  {
    title: 'The Batman',
    poster: 'https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r9T25onhq.jpg',
    rating: 8.5,
    genre: ['Action', 'Crime'],
    runtime: '2h 56m',
    release: '2022'
  },
  {
    title: 'Interstellar',
    poster: 'https://image.tmdb.org/t/p/w500/rAiYTfKGqDCRIIqo664sY9XZIvQ.jpg',
    rating: 8.6,
    genre: ['Sci-Fi', 'Drama'],
    runtime: '2h 49m',
    release: '2014'
  }
];

async function fetchShows(keyword = 'hollywood') {
  const endpoint = `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(keyword)}`;
  const response = await fetch(endpoint);
  if (!response.ok) {
    throw new Error('Unable to fetch remote movies');
  }
  return response.json();
}

function renderMovies(list = movieSamples, container) {
  container.innerHTML = list
    .map(
      (movie) => `
      <article class="card movie-card">
        <img src="${movie.poster || movie?.show?.image?.medium || 'https://placehold.co/400x600/111/EEE?text=SLATICKETS'}" alt="${movie.title || movie?.show?.name}">
        <div class="card-content movie-info">
          <h3>${movie.title || movie?.show?.name}</h3>
          <span class="stars">★ ${(movie.rating || movie?.show?.rating?.average || 8.0).toFixed
        ? (movie.rating || movie?.show?.rating?.average || 8.0).toFixed(1)
        : (movie.rating || movie?.show?.rating?.average || 8.0)}</span>
          <div class="chips">
            ${(movie.genre || movie?.show?.genres || ['Premier'])
              .slice(0, 3)
              .map((gen) => `<span class="chip">${gen}</span>`)
              .join('')}
          </div>
          <small class="muted">${movie.runtime || movie?.show?.runtime || 120} mins • ${movie.release || movie?.show?.premiered?.split('-')[0] || '2024'}</small>
          <a class="cta-btn" href="booking.html?title=${encodeURIComponent(movie.title || movie?.show?.name)}">Book Now</a>
        </div>
      </article>`
    )
    .join('');
}

function handleMoviesPage() {
  const container = document.querySelector('[data-movies-list]');
  if (!container) return;

  renderMovies(movieSamples, container);

  fetchShows()
    .then((data) => {
      const payload = data.slice(0, 8).map((item) => ({
        show: item.show
      }));
      renderMovies(movieSamples.concat(payload), container);
    })
    .catch(() => {
      // Keep static list if API fails silently
    });

  const searchInput = document.querySelector('#movie-search');
  searchInput?.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    const filtered = movieSamples.filter((movie) =>
      movie.title.toLowerCase().includes(query)
    );
    renderMovies(filtered.length ? filtered : movieSamples, container);
  });
}

function buildSeatMap() {
  const grid = document.querySelector('.seats');
  if (!grid) return;
  const selectedSeats = new Set();

  const updateSummary = () => {
    const seats = [...selectedSeats];
    const target = document.querySelector('[data-seat-output]');
    const totalTarget = document.querySelector('[data-total]');
    if (target) {
      target.textContent = seats.length ? seats.join(', ') : 'No seats selected';
    }
    if (totalTarget) {
      const total = seats.length * 12.5;
      totalTarget.textContent = `$${total.toFixed(2)}`;
    }
  };

  const createSeat = (row, number) => {
    const seatId = `${row}${number}`;
    const seat = document.createElement('button');
    seat.type = 'button';
    seat.className = 'seat';
    seat.textContent = seatId;
    if (bookedSeats.includes(seatId)) {
      seat.classList.add('booked');
      seat.disabled = true;
    }
    seat.addEventListener('click', () => {
      if (seat.classList.contains('booked')) return;
      seat.classList.toggle('selected');
      if (seat.classList.contains('selected')) {
        selectedSeats.add(seatId);
      } else {
        selectedSeats.delete(seatId);
      }
      updateSummary();
    });
    return seat;
  };

  'ABCDEFGH'.split('').forEach((row) => {
    for (let number = 1; number <= 8; number += 1) {
      grid.appendChild(createSeat(row, number));
    }
  });

  updateSummary();
}

function handleBookingForm() {
  const form = document.querySelector('#booking-form');
  if (!form) return;

  const params = new URLSearchParams(window.location.search);
  const movieInput = form.querySelector('#movie');
  if (movieInput && params.get('title')) {
    movieInput.value = params.get('title');
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const seats = document.querySelector('[data-seat-output]')?.textContent;
    if (!seats || seats === 'No seats selected') {
      alert('Please select at least one seat to continue.');
      return;
    }
    const data = Object.fromEntries(new FormData(form).entries());
    const summary = document.querySelector('[data-booking-summary]');
    if (summary) {
      summary.innerHTML = `
        <div class="alert success">
          Booking confirmed for <strong>${data.name}</strong>.<br/>
          Movie: <strong>${data.movie}</strong> • Date: ${data.date} • Show: ${data.showtime}<br/>
          Seats: ${seats}
        </div>
      `;
    }
    form.reset();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page;
  if (page === 'movies') {
    handleMoviesPage();
  }
  if (page === 'booking') {
    buildSeatMap();
    handleBookingForm();
  }
});

