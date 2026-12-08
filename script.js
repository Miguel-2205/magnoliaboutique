// --- VARIABLES GLOBALES PARA EL LIGHTBOX Y EL CARRITO ---
let lightboxImgsArray = [];
let lightboxIndexActual = 0;
let carrito = [];

// --- FUNCIONES DEL CARRITO DE COMPRAS CON CÁLCULO DE TOTAL ---

function agregarAlCarrito(nombre, precio, talleSeleccionado) {
    carrito.push({
        nombre: nombre,
        precioTexto: precio, // Guardamos el texto original para mostrar
        precioNumerico: limpiarPrecio(precio), // Convertimos a número para sumar
        talle: talleSeleccionado
    });
    
    actualizarContadorCarrito();
    actualizarVistaCarrito();
    
    // Efecto de latido / pulso profesional en el botón superior
    const btnCarrito = document.getElementById("btn-flotante-carrito");
    if (btnCarrito) {
        btnCarrito.classList.add("animar-latido");
        setTimeout(() => {
            btnCarrito.classList.remove("animar-latido");
        }, 400);
    }
}

function actualizarContadorCarrito() {
    const contador = document.getElementById("contador-carrito");
    const btnCarrito = document.getElementById("btn-flotante-carrito");
    
    if (contador) {
        contador.innerText = carrito.length;
    }

    // Cambia al estilo con color/activo si tiene productos, o vuelve a la normalidad si está vacío
    if (btnCarrito) {
        if (carrito.length > 0) {
            btnCarrito.classList.add("tiene-productos");
        } else {
            btnCarrito.classList.remove("tiene-productos");
        }
    }
}

// Función auxiliar para transformar "$28.000" o "$18.500" en un número real (28000)
function limpiarPrecio(precioStr) {
    if (!precioStr) return 0;
    // Remueve el signo de pesos, puntos y espacios
    let limpio = precioStr.replace('$', '').replace(/\./g, '').trim();
    return parseFloat(limpio) || 0;
}

function actualizarVistaCarrito() {
    const contenedorItems = document.getElementById("carrito-items");
    const contenedorTotal = document.getElementById("carrito-total-container");
    if (!contenedorItems) return;

    if (carrito.length === 0) {
        contenedorItems.innerHTML = `<p style="text-align: center; color: #777; padding: 20px;">Tu carrito está vacío.</p>`;
        if (contenedorTotal) contenedorTotal.innerHTML = "";
        return;
    }

    let htmlItems = "";
    let totalGeneral = 0;

    carrito.forEach((item, index) => {
        totalGeneral += item.precioNumerico;
        htmlItems += `
            <div class="carrito-item" style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #f2f2f2;">
                <div style="padding-right: 10px;">
                    <strong style="font-size: 14px; display: block; color: #333;">${item.nombre}</strong>
                    <span style="font-size: 12px; color: #666;">Talle: ${item.talle.toUpperCase()} | ${item.precioTexto}</span>
                </div>
                <button onclick="eliminarDelCarrito(${index})" style="background: none; border: none; color: #e74c3c; cursor: pointer; font-size: 16px; padding: 5px;"><i class="fa-solid fa-trash"></i></button>
            </div>
        `;
    });

    contenedorItems.innerHTML = htmlItems;

    // Renderiza el total fijo abajo para que no se mueva con el scroll
    if (contenedorTotal) {
        let totalFormateado = totalGeneral.toLocaleString('es-AR');
        contenedorTotal.innerHTML = `
            <span>Total:</span>
            <span style="color: #e74c3c;">$${totalFormateado}</span>
        `;
    }
}

function eliminarDelCarrito(index) {
    carrito.splice(index, 1);
    actualizarContadorCarrito();
    actualizarVistaCarrito();
}

function abrirModalCarrito() {
    const modal = document.getElementById("modalCarrito");
    if (modal) {
        modal.classList.add("activo");
        modal.style.display = "flex"; // Forzamos la visualización
    }
    actualizarVistaCarrito(); // Dibuja la lista al abrir
}

function cerrarModalCarrito() {
    const modal = document.getElementById("modalCarrito");
    if (modal) {
        modal.classList.remove("activo");
        modal.style.display = "none";
    }
}

function finalizarCompraWhatsApp() {
    if (carrito.length === 0) {
        alert("Tu carrito está vacío.");
        return;
    }

    let mensaje = "¡Hola! Me gustaría hacer el siguiente pedido:\n\n";
    let totalGeneral = 0;

    carrito.forEach((item, index) => {
        totalGeneral += item.precioNumerico;
        mensaje += `${index + 1}. *${item.nombre}* - Talle: ${item.talle} - ${item.precioTexto}\n`;
    });

    let totalFormateado = totalGeneral.toLocaleString('es-AR');
    mensaje += `\n*TOTAL A PAGAR: $${totalFormateado}*\n`;
    mensaje += `\n¿Me confirman stock y datos para el pago por favor?`;

    const linkWp = `https://api.whatsapp.com/send?phone=${CONFIG.telefonoWhatsApp}&text=${encodeURIComponent(mensaje)}`;
    window.open(linkWp, '_blank');
}

// --- 1. Función para mover el carrusel de categorías (PC) ---
function moverCarruselCat(boton, direccion) {
    const contenedorCat = boton.closest(".categoria-contenedor");
    if (!contenedorCat) return;
    const grid = contenedorCat.querySelector(".grid-productos");
    if (!grid) return;

    const desplazamiento = 350 * direccion;
    grid.scrollBy({
        left: desplazamiento,
        behavior: 'smooth'
    });
}

// --- 2. Función para cambiar de imagen en la tarjeta pequeña ---
function cambiarSlide(galeriaId, direccion) {
    const galeria = document.getElementById(galeriaId);
    if (!galeria) return;
    
    const slides = galeria.querySelectorAll(".img-slide");
    if (slides.length <= 1) return;

    let indexActual = Array.from(slides).findIndex(img => img.classList.contains("activa"));
    if (indexActual === -1) indexActual = 0;

    slides[indexActual].classList.remove("activa");

    let nuevoIndex = indexActual + direccion;
    if (nuevoIndex >= slides.length) {
        nuevoIndex = 0;
    } else if (nuevoIndex < 0) {
        nuevoIndex = slides.length - 1;
    }

    slides[nuevoIndex].classList.add("activa");
}

// --- 3. Funciones del Lightbox (Pantalla completa con carrusel y zoom) ---
function abrirLightbox(imagenesList, indiceInicial, elementoImg) {
    lightboxImgsArray = imagenesList;
    
    if (elementoImg) {
        const galeriaCard = elementoImg.closest('.galeria-manual');
        if (galeriaCard) {
            const slides = Array.from(galeriaCard.querySelectorAll('.img-slide'));
            const indexActivoVisual = slides.findIndex(img => img.classList.contains('activa'));
            
            if (indexActivoVisual !== -1) {
                lightboxIndexActual = indexActivoVisual;
            } else {
                lightboxIndexActual = indiceInicial;
            }
        } else {
            lightboxIndexActual = indiceInicial;
        }
    } else {
        lightboxIndexActual = indiceInicial;
    }

    let modal = document.getElementById("lightboxModal");
    if (!modal) {
        const modalHTML = `
            <div id="lightboxModal" class="lightbox-modal" onclick="cerrarLightboxFuera(event)">
                <button class="lightbox-cerrar" onclick="cerrarLightbox()">&times;</button>
                <div class="lightbox-container-interno">
                    <button class="lightbox-flecha izquierda" id="lbBtnIzq" onclick="cambiarSlideLightbox(-1)">&#10094;</button>
                    <img class="lightbox-content" id="lightboxImg" onclick="toggleZoom(this)">
                    <button class="lightbox-flecha derecha" id="lbBtnDer" onclick="cambiarSlideLightbox(1)">&#10095;</button>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        modal = document.getElementById("lightboxModal");
    }

    actualizarImagenLightbox();
    modal.classList.add("activo");
}

function actualizarImagenLightbox() {
    const imgModal = document.getElementById("lightboxImg");
    const btnIzq = document.getElementById("lbBtnIzq");
    const btnDer = document.getElementById("lbBtnDer");

    if (!imgModal) return;

    imgModal.src = lightboxImgsArray[lightboxIndexActual];
    imgModal.classList.remove("zoom");

    if (lightboxImgsArray.length <= 1) {
        btnIzq.classList.add("oculta");
        btnDer.classList.add("oculta");
    } else {
        btnIzq.classList.remove("oculta");
        btnDer.classList.remove("oculta");
    }
}

function cambiarSlideLightbox(direccion) {
    lightboxIndexActual += direccion;
    if (lightboxIndexActual >= lightboxImgsArray.length) {
        lightboxIndexActual = 0;
    } else if (lightboxIndexActual < 0) {
        lightboxIndexActual = lightboxImgsArray.length - 1;
    }
    actualizarImagenLightbox();
}

function cerrarLightbox() {
    const modal = document.getElementById("lightboxModal");
    if (modal) modal.classList.remove("activo");
}

function cerrarLightboxFuera(event) {
    if (event.target.id === "lightboxModal") cerrarLightbox();
}

function toggleZoom(img) {
    img.classList.toggle("zoom");
}

// --- 4. Función principal que dibuja las tarjetas agrupadas por categorías ---
function renderizarProductos(productosAMostrar) {
    const contenedor = document.getElementById("contenedor-productos");
    if (!contenedor) return;

    if (!productosAMostrar || productosAMostrar.length === 0) {
        contenedor.innerHTML = `<p style="text-align: center; padding: 40px; font-size: 18px; color: #666;">No hay productos en esta categoría actualmente.</p>`;
        return;
    }

    const categoriasDisponibles = [...new Set(productosAMostrar.map(p => p.categoria))];
    let htmlContenido = "";

    categoriasDisponibles.forEach(catKey => {
        const productosDeCat = productosAMostrar.filter(p => p.categoria === catKey);
        const nombreCatFormateado = catKey.charAt(0).toUpperCase() + catKey.slice(1);

        htmlContenido += `
            <section class="seccion-catalogo">
                <div class="titulo-container">
                    <h2>${nombreCatFormateado}</h2>
                    <div class="linea-decorativa"></div>
                </div>
                
                <div class="categoria-contenedor">
                    <button class="flecha-slider-cat izquierda" onclick="moverCarruselCat(this, -1)">&#10094;</button>
                    
                    <div class="grid-productos" onscroll="actualizarFlechas(this)">
        `;

        productosDeCat.forEach((prod, index) => {
            const galeriaId = `galeria-${catKey}-${index}`;
            let imagenesHTML = "";
            const listaImgs = prod.imagenes || [prod.imagen];
            const tieneMultiplesImgs = listaImgs.length > 1;
            
            const imgsJsonString = JSON.stringify(listaImgs).replace(/"/g, '&quot;');

            listaImgs.forEach((imgSrc, imgIndex) => {
                const claseActiva = imgIndex === 0 ? "img-slide activa" : "img-slide";
                imagenesHTML += `<img src="${imgSrc}" alt="${prod.nombre}" class="${claseActiva}" onclick="abrirLightbox(${imgsJsonString}, ${imgIndex}, this)">`;
            });

            const estiloFlechas = tieneMultiplesImgs ? "" : "style='display: none;'";

            // AQUÍ CAMBIAMOS EL BOTÓN DIRECTO POR EL DE AGREGAR AL CARRITO
            htmlContenido += `
                <div class="producto-card">
                    <div class="galeria-manual" id="${galeriaId}">
                        <div class="imagenes-container">
                            ${imagenesHTML}
                        </div>
                        <button class="flecha-galeria izquierda" ${estiloFlechas} onclick="cambiarSlide('${galeriaId}', -1)"><i class="fa-solid fa-chevron-left"></i></button>
                        <button class="flecha-galeria derecha" ${estiloFlechas} onclick="cambiarSlide('${galeriaId}', 1)"><i class="fa-solid fa-chevron-right"></i></button>
                    </div>
                    <div class="producto-info">
                        <h3>${prod.nombre}</h3>
                        <p class="talles">TALLES DISPONIBLES: ${prod.talles.toUpperCase()}</p>
                        <p class="precio">${prod.precio}</p>
                        <button class="btn-lo-quiero" onclick="agregarAlCarrito('${prod.nombre}', '${prod.precio}', '${prod.talles}')">AGREGAR AL CARRITO</button>
                    </div>
                </div>
            `;
        });

        htmlContenido += `
                    </div>
                    <button class="flecha-slider-cat derecha" onclick="moverCarruselCat(this, 1)">&#10095;</button>
                </div>
            </section>
        `;
    });

    contenedor.innerHTML = htmlContenido;
    
    setTimeout(() => {
        verificarFlechasCarrusel();
        actualizarTarjetaActivaCelular();
    }, 50);

    const grids = contenedor.querySelectorAll(".grid-productos");
    grids.forEach(grid => {
        grid.addEventListener("scroll", actualizarTarjetaActivaCelular);
    });
}

// --- 5. Función para filtrar productos desde los botones del menú ---
function filtrarProductos(categoria) {
    const fuente = typeof listaProductos !== 'undefined' ? listaProductos : (typeof productos !== 'undefined' ? productos : []);
    if (fuente.length === 0) return;
    
    if (categoria === 'todos') {
        renderizarProductos(fuente);
    } else if (categoria === 'destacados') {
        const destacados = fuente.filter(p => p.destacado === true);
        renderizarProductos(destacados);
    } else {
        const filtrados = fuente.filter(p => p.categoria.toLowerCase() === categoria.toLowerCase());
        renderizarProductos(filtrados);
    }
}

// --- 6. Control inteligente de flechas laterales (PC) ---
function verificarFlechasCarrusel() {
    if (window.innerWidth <= 768) return;

    const contenedoresGrid = document.querySelectorAll(".grid-productos");
    contenedoresGrid.forEach(grid => {
        const contenedorCat = grid.closest(".categoria-contenedor");
        if (!contenedorCat) return;

        const flechaIzq = contenedorCat.querySelector(".flecha-slider-cat.izquierda");
        const flechaDer = contenedorCat.querySelector(".flecha-slider-cat.derecha");

        const tieneDesborde = grid.scrollWidth > grid.clientWidth;

        if (tieneDesborde) {
            if (grid.scrollLeft > 5) {
                if (flechaIzq) flechaIzq.classList.add("activa");
            } else {
                if (flechaIzq) flechaIzq.classList.remove("activa");
            }

            const maxScrollLeft = grid.scrollWidth - grid.clientWidth - 5;
            if (grid.scrollLeft < maxScrollLeft) {
                if (flechaDer) flechaDer.classList.add("activa");
            } else {
                if (flechaDer) flechaDer.classList.remove("activa");
            }
        } else {
            if (flechaIzq) flechaIzq.classList.remove("activa");
            if (flechaDer) flechaDer.classList.remove("activa");
        }
    });
}

function actualizarFlechas(grid) {
    verificarFlechasCarrusel();
}

window.addEventListener("resize", () => {
    verificarFlechasCarrusel();
    actualizarTarjetaActivaCelular();
});

// --- CONTROL DE OPACIDAD Y ZOOM PARA EL CARRUSEL EN CELULARES ---
function actualizarTarjetaActivaCelular() {
    if (window.innerWidth > 768) return;

    const grids = document.querySelectorAll(".grid-productos");
    grids.forEach(grid => {
        const tarjetas = grid.querySelectorAll(".producto-card");
        if (tarjetas.length === 0) return;

        const gridRect = grid.getBoundingClientRect();
        const centroGrid = gridRect.left + gridRect.width / 2;

        let tarjetaCercana = null;
        let menorDistancia = Infinity;

        tarjetas.forEach(tarjeta => {
            const tarjetaRect = tarjeta.getBoundingClientRect();
            const centroTarjeta = tarjetaRect.left + tarjetaRect.width / 2;
            const distancia = Math.abs(centroGrid - centroTarjeta);

            if (distancia < menorDistancia) {
                menorDistancia = distancia;
                tarjetaCercana = tarjeta;
            }
        });

        tarjetas.forEach(tarjeta => tarjeta.classList.remove("activa-centro"));
        if (tarjetaCercana) {
            tarjetaCercana.classList.add("activa-centro");
        }
    });
}

// --- 7. Carga inicial automática al abrir la página ---
document.addEventListener("DOMContentLoaded", () => {
    const datosACargar = typeof listaProductos !== 'undefined' ? listaProductos : (typeof productos !== 'undefined' ? productos : null);

    if (datosACargar) {
        renderizarProductos(datosACargar);
    } else {
        console.error("No se encontró ninguna lista de productos cargada.");
    }

    const grids = document.querySelectorAll(".grid-productos");
    grids.forEach(grid => {
        grid.addEventListener("scroll", actualizarTarjetaActivaCelular);
    });
});
// --- CARRUSEL AUTOMÁTICO PARA EL BANNER SUPERIOR ---
document.addEventListener("DOMContentLoaded", () => {
    setInterval(() => {
        const contenedorBanner = document.getElementById("bannerCarrusel");
        if (!contenedorBanner) return;

        const slides = contenedorBanner.querySelectorAll(".banner-sorteo-img");
        if (slides.length <= 1) return;

        let indexActual = Array.from(slides).findIndex(img => img.classList.contains("activa"));
        if (indexActual === -1) indexActual = 0;

        slides[indexActual].classList.remove("activa");

        let nuevoIndex = indexActual + 1;
        if (nuevoIndex >= slides.length) {
            nuevoIndex = 0;
        }

        slides[nuevoIndex].classList.add("activa");
    }, 4000); // Rota cada 4 segundos
});
// --- FUNCIÓN DE BÚSQUEDA POR NOMBRE Y CATEGORÍA CON AUTO-SCROLL ---
function filtrarPorBusqueda(textoBusqueda) {
    const fuente = typeof listaProductos !== 'undefined' ? listaProductos : (typeof productos !== 'undefined' ? productos : []);
    if (fuente.length === 0) return;

    const texto = textoBusqueda.toLowerCase().trim();

    if (texto === "") {
        renderizarProductos(fuente);
        return;
    }

    // Filtramos si el nombre o la categoría coinciden con lo que escribiste
    const resultados = fuente.filter(p => {
        const nombreProd = p.nombre ? p.nombre.toLowerCase() : "";
        const categoriaProd = p.categoria ? p.categoria.toLowerCase() : "";
        
        return nombreProd.includes(texto) || categoriaProd.includes(texto);
    });

    renderizarProductos(resultados);

    // Hace scroll automático hacia la sección de colección para que los resultados queden a la vista
    const seccionColeccion = document.getElementById("coleccion");
    if (seccionColeccion) {
        seccionColeccion.scrollIntoView({ behavior: 'smooth' });
    }
}

// --- EFECTO DE NIEVE SUAVE NAVIDEÑA ---
document.addEventListener("DOMContentLoaded", () => {
    const capa = document.createElement("div");
    capa.className = "nieve-capa";
    capa.setAttribute("aria-hidden", "true");

    const esCelular = window.innerWidth <= 768;
    const cantidadCopos = esCelular ? 16 : 30;
    const simbolos = ["•", "❄"];

    for (let i = 0; i < cantidadCopos; i++) {
        const copo = document.createElement("span");
        copo.className = "copo-nieve";
        copo.textContent = simbolos[i % 2 === 0 ? 0 : 1];

        const tamano = esCelular
            ? (9 + Math.random() * 6).toFixed(1)
            : (11 + Math.random() * 9).toFixed(1);
        const izquierda = (Math.random() * 100).toFixed(2);
        const duracion = (9 + Math.random() * 9).toFixed(1);
        const retraso = (-Math.random() * 12).toFixed(1);
        const opacidad = (0.35 + Math.random() * 0.45).toFixed(2);
        const desvioX = ((Math.random() - 0.5) * 70).toFixed(0) + "px";

        copo.style.left = `${izquierda}%`;
        copo.style.fontSize = `${tamano}px`;
        copo.style.animationDuration = `${duracion}s`;
        copo.style.animationDelay = `${retraso}s`;
        copo.style.setProperty("--opacidad-copo", opacidad);
        copo.style.setProperty("--desvio-x", desvioX);

        capa.appendChild(copo);
    }

    document.body.appendChild(capa);
});

// --- RECORRIDO TIPO GUSANITO CON LAMPARITAS DE COLORES POR EL CONTORNO ---
document.addEventListener("DOMContentLoaded", () => {
    const esCelular = window.innerWidth <= 768;
    const duracionCiclo = 4.2;

    const paleta = [
        { clase: "l-celeste", color: "#3498db" },
        { clase: "l-rojo", color: "#e74c3c" },
        { clase: "l-naranja", color: "#f39c12" },
        { clase: "l-verde", color: "#2ecc71" },
        { clase: "l-amarillo", color: "#f1c40f" },
        { clase: "l-violeta", color: "#9b59b6" }
    ];

    const puntos = [];
    const pasosHorizontales = esCelular ? 7 : 15;
    const pasosVerticales = esCelular ? 6 : 9;

    // 1. Borde superior (lamparitas colgando hacia abajo)
    for (let i = 0; i <= pasosHorizontales; i++) {
        const pct = 4 + (i / pasosHorizontales) * 92;
        const rot = i % 2 === 0 ? -12 : 12;
        puntos.push({
            left: `${pct.toFixed(2)}%`,
            top: "2px",
            vertical: false,
            rot: rot
        });
    }

    // 2. Borde derecho (lamparitas apuntando hacia adentro)
    for (let i = 1; i <= pasosVerticales; i++) {
        const pct = 6 + (i / pasosVerticales) * 84;
        const rot = i % 2 === 0 ? -10 : 10;
        puntos.push({
            left: "calc(100% - 22px)",
            top: `${pct.toFixed(2)}vh`,
            vertical: true,
            rot: rot
        });
    }

    // 3. Borde inferior (evitando carrito abajo-izquierda y WhatsApp abajo-derecha)
    for (let i = pasosHorizontales; i >= 0; i--) {
        const pct = 12 + (i / pasosHorizontales) * 76;
        const rot = i % 2 === 0 ? 168 : 192;
        puntos.push({
            left: `${pct.toFixed(2)}%`,
            top: "calc(100vh - 22px)",
            vertical: false,
            rot: rot
        });
    }

    // 4. Borde izquierdo (subiendo hacia arriba)
    for (let i = pasosVerticales; i >= 1; i--) {
        const pct = 6 + (i / pasosVerticales) * 84;
        const rot = i % 2 === 0 ? 170 : 190;
        puntos.push({
            left: "2px",
            top: `${pct.toFixed(2)}vh`,
            vertical: true,
            rot: rot
        });
    }

    const total = puntos.length;
    puntos.forEach((pt, idx) => {
        const tono = paleta[idx % paleta.length];
        const foco = document.createElement("div");
        foco.className = `lamparita-gusanito ${tono.clase}${pt.vertical ? " lamparita-v" : ""}`;
        foco.setAttribute("aria-hidden", "true");
        foco.style.left = pt.left;
        foco.style.top = pt.top;
        foco.style.transform = `rotate(${pt.rot}deg)`;

        const delay = -((idx / total) * duracionCiclo).toFixed(2);
        foco.style.animationDelay = `${delay}s`;

        foco.innerHTML = pt.vertical
            ? `
                <svg viewBox="0 0 24 14" fill="none">
                    <path d="M1 7 H6" stroke="#222" stroke-width="1.6" stroke-linecap="round" />
                    <rect x="6" y="4.5" width="4" height="5" rx="1" fill="#333" stroke="#1f1f1f" stroke-width="1" />
                    <path d="M10 4.5 C15 3.5, 22 4.5, 22 7 C22 9.5, 15 10.5, 10 9.5 Z" fill="${tono.color}" stroke="#1f1f1f" stroke-width="1.1" />
                </svg>
            `
            : `
                <svg viewBox="0 0 14 24" fill="none">
                    <path d="M7 1 V6" stroke="#222" stroke-width="1.6" stroke-linecap="round" />
                    <rect x="4.5" y="6" width="5" height="4" rx="1" fill="#333" stroke="#1f1f1f" stroke-width="1" />
                    <path d="M4.5 10 C3.5 15, 4.5 22, 7 22 C9.5 22, 10.5 15, 9.5 10 Z" fill="${tono.color}" stroke="#1f1f1f" stroke-width="1.1" />
                </svg>
            `;

        document.body.appendChild(foco);
    });
});
