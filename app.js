import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'

// --- CREDENCIALES DE SUPABASE ---
// IMPORTANTE: Reemplaza estos valores con los de tu proyecto en Supabase
const SUPABASE_URL = 'TU_URL_AQUI'; // Project Settings > API > Project URL
const SUPABASE_KEY = 'TU_ANON_KEY_AQUI'; // Project Settings > API > anon/public key

// Número de WhatsApp (ya configurado con el número de tu mamá)
const whatsappNumber = "56988844973"; // +56 9 8884 4973

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Formateador de precios chilenos
const formatter = new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    minimumFractionDigits: 0
});

// Función principal: Cargar productos desde Supabase
export async function cargarCatalogo() {
    const contenedor = document.getElementById('product-grid');
    if (!contenedor) return;

    // Mostrar loading
    contenedor.innerHTML = `
        <div class="col-span-full text-center py-20">
            <span class="material-icons-outlined animate-spin text-4xl text-primary">sync</span>
            <p class="mt-2 text-gray-500">Cargando productos del horno...</p>
        </div>
    `;

    // Consultar base de datos
    const { data: productos, error } = await supabase
        .from('recetas')
        .select('*')
        .order('nombre');

    if (error) {
        console.error('Error al cargar productos:', error);
        contenedor.innerHTML = `
            <div class="col-span-full text-center py-20">
                <span class="material-icons-outlined text-6xl text-red-500 mb-4">error_outline</span>
                <p class="text-red-500 font-bold text-lg mb-2">Error conectando con la base de datos</p>
                <p class="text-gray-600 text-sm">Verifica las credenciales de Supabase en app.js</p>
                <code class="block mt-4 bg-gray-100 p-3 rounded text-xs text-left max-w-md mx-auto">
                    ${error.message}
                </code>
            </div>
        `;
        return;
    }

    if (!productos || productos.length === 0) {
        contenedor.innerHTML = `
            <div class="col-span-full text-center py-20">
                <span class="material-icons-outlined text-6xl text-gray-400 mb-4">inventory_2</span>
                <p class="text-gray-500 text-lg font-semibold">No hay productos en el catálogo aún</p>
                <p class="text-gray-400 text-sm mt-2">Agrega productos desde el ERP de administración</p>
            </div>
        `;
        return;
    }

    // Limpiar contenedor
    contenedor.innerHTML = '';

    // Generar tarjetas de productos
    productos.forEach(prod => {
        const img = prod.imagen_url || 'https://images.unsplash.com/photo-1563729768-397d69780073?q=80&w=800';
        const precio = formatter.format(prod.precio_venta || 0);
        const categoria = prod.categoria || 'General';
        const descripcion = prod.descripcion || 'Producto artesanal de calidad premium.';

        // Mensaje personalizado para WhatsApp
        const mensajeWhatsApp = encodeURIComponent(
            `Hola! 🧁 Quiero pedir:\n\n` +
            `📦 Producto: ${prod.nombre}\n` +
            `💰 Precio: ${precio}\n\n` +
            `¿Está disponible?`
        );

        const cardHTML = `
            <div class="group bg-surface-light dark:bg-surface-dark rounded-xl shadow-sm hover:shadow-xl border border-gray-100 dark:border-gray-800 overflow-hidden transition-all duration-300 flex flex-col product-card" data-category="${categoria}">
                <div class="relative h-64 overflow-hidden">
                    <img alt="${prod.nombre}" 
                         class="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500" 
                         src="${img}"
                         onerror="this.src='https://images.unsplash.com/photo-1563729768-397d69780073?q=80&w=800'"
                    />
                    <div class="absolute top-3 right-3 bg-white dark:bg-gray-900 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide text-gray-800 dark:text-gray-200 shadow-md">
                        ${categoria}
                    </div>
                    <div class="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
                <div class="p-5 flex flex-col flex-grow">
                    <h3 class="font-heading text-xl font-bold text-gray-900 dark:text-white mb-2 line-clamp-1">
                        ${prod.nombre}
                    </h3>
                    <p class="text-gray-500 dark:text-gray-400 text-sm mb-4 line-clamp-2 flex-grow">
                        ${descripcion}
                    </p>
                    <div class="mt-auto pt-4 border-t border-gray-100 dark:border-gray-700 space-y-3">
                        <div class="flex justify-between items-baseline">
                            <span class="text-xs text-gray-500 dark:text-gray-400 uppercase font-semibold tracking-wide">Precio</span>
                            <span class="text-2xl font-bold text-primary">${precio}</span>
                        </div>
                        <a href="https://wa.me/${whatsappNumber}?text=${mensajeWhatsApp}" 
                           target="_blank" 
                           class="w-full py-3 px-4 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-lg font-medium transition-all duration-200 flex justify-center items-center gap-2 shadow-md hover:shadow-lg transform hover:-translate-y-0.5">
                            <i class="fab fa-whatsapp text-lg"></i>
                            <span>Pedir por WhatsApp</span>
                        </a>
                    </div>
                </div>
            </div>
        `;
        contenedor.innerHTML += cardHTML;
    });

    // Mostrar contador de productos
    mostrarContador(productos.length);
}

// Mostrar contador de productos
function mostrarContador(total) {
    const contadorDiv = document.getElementById('product-counter');
    if (contadorDiv) {
        contadorDiv.textContent = `${total} producto${total !== 1 ? 's' : ''} disponible${total !== 1 ? 's' : ''}`;
    }
}

// Sistema de filtros por categoría
function setupFilters() {
    const buttons = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.product-card');
    
    buttons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Resetear estilos de todos los botones
            buttons.forEach(b => {
                b.classList.remove('bg-primary', 'text-white', 'shadow-lg');
                b.classList.add('bg-surface-light', 'text-gray-700', 'border', 'border-gray-200');
            });
            
            // Aplicar estilo activo al botón clickeado
            e.target.classList.remove('bg-surface-light', 'text-gray-700', 'border', 'border-gray-200');
            e.target.classList.add('bg-primary', 'text-white', 'shadow-lg');

            const filter = e.target.dataset.filter;
            let visibleCount = 0;
            
            // Filtrar tarjetas
            cards.forEach(card => {
                if (filter === 'Todos' || card.dataset.category === filter) {
                    card.style.display = 'flex';
                    visibleCount++;
                } else {
                    card.style.display = 'none';
                }
            });

            // Actualizar contador
            mostrarContador(visibleCount);
        });
    });
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    cargarCatalogo().then(() => {
        setupFilters();
    });
});

// Exportar funciones para uso externo si es necesario
export { setupFilters, mostrarContador };