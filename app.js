class EnglishExplorerApp {
    constructor() {
        this.themesData = [];
        // Placeholder con nuestro color celeste principal para las imágenes faltantes
        this.placeholderUrl = 'https://placehold.co/400x200/00bcd4/ffffff?text=Recurso+Visual+Claro'; 
        this.init();
    }

    async init() {
        try {
            await this.loadThemes();
            
            // Inicialización específica según la página cargada
            if (document.getElementById('searchInput')) {
                this.initSearchPage();
            }
            if (document.getElementById('resourceCardsGrid')) {
                this.loadResourcesPage(); 
                this.setupModalListeners(); // Configura los listeners del modal
            }
        } catch (error) {
            console.error('CRITICAL ERROR: Failed to load application data:', error);
            // Mensaje de error visible y amigable para el usuario
            const errorMessage = '<p style="color:#ff0000; text-align:center; padding: 20px; font-weight: 700;">¡ERROR CRÍTICO! No se pudo cargar **data/themes.json**. ¡Asegúrate de que el archivo esté en una carpeta llamada **data**!</p>';
            if (document.getElementById('searchResults')) {
                document.getElementById('searchResults').innerHTML = errorMessage;
            } else if (document.getElementById('resourceCardsGrid')) {
                document.getElementById('resourceCardsGrid').innerHTML = errorMessage;
            }
        }
    }

    // Carga los datos desde themes.json
    async loadThemes() {
        const response = await fetch('data/themes.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        this.themesData = await response.json();
    }

    // Inicializa la página de búsqueda (search.html)
    initSearchPage() {
        const searchInput = document.getElementById('searchInput');
        const searchButton = document.getElementById('searchButton');

        if (searchButton) {
            searchButton.onclick = () => this.performSearch();
        }

        if (searchInput) {
            searchInput.addEventListener('keypress', (event) => {
                if (event.key === 'Enter') {
                    this.performSearch();
                }
            });
        }
        
        // Muestra TODOS los temas (8 temas) al cargar la página de búsqueda
        this.displayResults(this.themesData);
    }
    
    // Inicializa la página de recursos (resources.html) - MUESTRA SOLO RECURSOS VISUALES
    loadResourcesPage() {
        const grid = document.getElementById('resourceCardsGrid');
        const loading = document.getElementById('loadingResources');
        
        if (loading) loading.style.display = 'none';

        // Filtra para mostrar solo los recursos visuales
        const visualResources = this.themesData.filter(theme => theme.is_visual_resource === true);

        visualResources.forEach(theme => {
            const card = document.createElement('div');
            card.classList.add('resource-card');
            
            // Usamos un atributo de datos para guardar el ID
            card.dataset.themeId = theme.id; 

            const imageUrl = theme.image && theme.image.length > 0 ? theme.image : this.placeholderUrl; 

            card.innerHTML = `
                <img src="${imageUrl}" alt="${theme.title}" onerror="this.onerror=null;this.src='${this.placeholderUrl}';" />
                <h3>${theme.title}</h3>
                <p style="color:var(--gris-suave);">${theme.description}</p>
            `;
            grid.appendChild(card);
            
            // Agregamos el listener de clic que abre el modal
            card.addEventListener('click', () => this.openModal(theme.id));
        });
    }

    // Ejecuta la lógica de búsqueda
    performSearch() {
        const query = document.getElementById('searchInput').value.toLowerCase().trim();
        
        const filteredThemes = this.themesData.filter(theme =>
            theme.title.toLowerCase().includes(query) ||
            theme.description.toLowerCase().includes(query) ||
            (theme.tags && theme.tags.some(tag => tag.toLowerCase().includes(query)))
        );
        
        this.displayResults(filteredThemes, query);
    }

    // Muestra los resultados en el DOM de search.html
    displayResults(results, query = null) {
        const resultsDiv = document.getElementById('searchResults');
        const noResultsText = document.getElementById('noResultsText');
        resultsDiv.innerHTML = '';
        
        if (results.length > 0) {
            if (noResultsText) noResultsText.style.display = 'none';
            
            results.forEach(theme => {
                const card = document.createElement('div');
                card.classList.add('result-card');
                
                const imageUrl = theme.image && theme.image.length > 0 ? theme.image : this.placeholderUrl; 

                card.innerHTML = `
                    <img src="${imageUrl}" alt="${theme.title}" onerror="this.onerror=null;this.src='${this.placeholderUrl}';" />
                    <h3>${theme.title}</h3>
                    <p>${theme.description}</p>
                    <p class="tags" style="color:var(--gris-suave);"><strong>Tags:</strong> ${theme.tags ? theme.tags.join(', ') : 'N/A'}</p>
                `;
                resultsDiv.appendChild(card);
            });
        } else {
            if (noResultsText) {
                 noResultsText.textContent = query 
                    ? `No se encontraron resultados para "${query}". Intenta con otra palabra clave.`
                    : 'Busca un tema como "verbos" o "modismos" para empezar.';
                 noResultsText.style.display = 'block';
            }
        }
    }
    
    // ********** LÓGICA DEL MODAL **********
    
    // 1. Abre el modal con los datos del tema
    openModal(themeId) {
        const theme = this.themesData.find(t => t.id === themeId);
        const modal = document.getElementById('visualModal');
        const modalTitle = document.getElementById('modalTitle');
        const modalBody = document.getElementById('modalBody');
        const modalTags = document.getElementById('modalTags');

        if (!theme) return;

        // Cargar contenido
        modalTitle.textContent = theme.title;
        modalBody.innerHTML = `
            <p style="text-align:center; font-style:italic;">${theme.description}</p>
            <img src="${theme.image}" alt="${theme.title}" onerror="this.onerror=null;this.src='${this.placeholderUrl}';" />
        `;
        modalTags.textContent = `Palabras clave: ${theme.tags ? theme.tags.join(', ') : 'N/A'}`;

        // Mostrar el modal
        modal.style.display = 'block';
    }

    // 2. Configura los eventos para cerrar el modal (botón X y clic fuera)
    setupModalListeners() {
        const modal = document.getElementById('visualModal');
        const closeButton = document.querySelector('.close-button');

        // Cierra al hacer clic en la 'x'
        if (closeButton) {
            closeButton.onclick = () => {
                modal.style.display = 'none';
            };
        }

        // Cierra al hacer clic fuera del modal
        window.onclick = (event) => {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        };
    }
    
    // ***************************************
}

// Inicializa la aplicación después de que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', () => {
    window.englishExplorerApp = new EnglishExplorerApp();
});