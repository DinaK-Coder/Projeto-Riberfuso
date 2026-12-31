/** Busca da abertura: um formulário comum, que funciona antes de o JavaScript carregar. */
export function HeroSearch() {
  return (
    <form
      action="/catalogo"
      role="search"
      className="hero-search mt-6 sm:mt-7"
      data-hero-cta
    >
      <label htmlFor="hero-busca" className="sr-only">
        Buscar no catálogo
      </label>
      <input
        id="hero-busca"
        type="search"
        name="q"
        required
        placeholder="Ex.: parafuso M8"
        autoComplete="off"
        className="hero-search-input"
      />
      <button type="submit" className="hero-search-button">
        Buscar
      </button>
    </form>
  );
}
