window.onload = function() {
    const csvFile = 'productos.csv.csv'; 
    const whatsappNumber = "525528103039";
    let allProducts = [];
    let cart = [];

    // 1. CARGA DEL CSV
    Papa.parse(csvFile, {
        download: true,
        header: true,
        skipEmptyLines: true,
        complete: function(results) {
            // Limpieza de nombres de columnas para evitar errores de espacios
            allProducts = results.data.map(item => {
                let cleanItem = {};
                for (let key in item) {
                    cleanItem[key.trim()] = item[key];
                }
                return cleanItem;
            }).filter(p => p.Title || p.Nombre || p.Handle);

            console.log("Catálogo listo con " + allProducts.length + " productos.");
            renderizar(allProducts);
        }
    });

    // 2. FUNCIÓN PARA DIBUJAR PRODUCTOS EN EL GRID
    function renderizar(lista) {
        const contenedor = document.getElementById('product-container');
        if (!contenedor) return;
        contenedor.innerHTML = '';
        
        if (lista.length === 0) {
            contenedor.innerHTML = "<p style='grid-column: 1/-1; text-align:center; padding: 40px;'>No se encontraron perfumes en esta categoría.</p>";
            return;
        }

        lista.forEach((item) => {
            const n = item.Title || item.Nombre || "Perfume";
            const p = item['Variant Price'] || item.Precio || "0.00";
            const i = item['Image Src'] || item.Imagen || 'img/fondo.png.jpeg';

            const card = document.createElement('div');
            card.className = 'product-card';
            card.innerHTML = `
                <img src="${i}" onerror="this.src='img/fondo.png.jpeg'">
                <h3>${n}</h3>
                <p class="precio"><strong>$${p}</strong></p>
                <div class="btns-group">
                    <button class="btn-add-cart" onclick="agregarCarrito('${n.replace(/'/g, "")}', '${p}')">Añadir al Carrito</button>
                    <button class="btn-quick" onclick="whatsappDirecto('${n.replace(/'/g, "")}')">Consulta Rápida</button>
                </div>
            `;
            contenedor.appendChild(card);
        });
    }

    // 3. FILTRO POR SEXO OBJETIVO (Masculino / Femenino)
    window.filterGender = function(generoDeseado) {
        const filtrados = allProducts.filter(p => {
            // Buscamos dinámicamente la columna que contiene "Sexo objetivo"
            const columnaSexo = Object.keys(p).find(key => key.includes("Sexo objetivo"));
            if (columnaSexo) {
                const valor = (p[columnaSexo] || "").toLowerCase().trim();
                return valor === generoDeseado.toLowerCase();
            }
            return false;
        });

        renderizar(filtrados);
        
        // Scroll suave al catálogo al filtrar
        const seccionCat = document.querySelector('.categories');
        if(seccionCat) seccionCat.scrollIntoView({ behavior: 'smooth' });
    };

    // 4. LÓGICA DEL CARRITO (Añadir y Quitar)
    window.agregarCarrito = function(nombre, precio) {
        const numPrecio = parseFloat(String(precio).replace(/[$,]/g, '')) || 0;
        // Agregamos un ID único usando el tiempo actual para poder borrarlo después
        cart.push({ 
            id: Date.now() + Math.random(), 
            nombre: nombre, 
            precio: numPrecio 
        });
        
        actualizarContador();
        alert("¡" + nombre + " añadido al carrito!");
    };

    window.eliminarDelCarrito = function(idUnico) {
        // Filtramos el carrito para quitar solo el que coincida con el ID
        cart = cart.filter(item => item.id !== idUnico);
        actualizarContador();
        actualizarVistaCarrito(); // Refrescar la lista del modal
    };

    function actualizarContador() {
        const contador = document.getElementById('cart-count');
        if(contador) contador.innerText = cart.length;
    }

    function actualizarVistaCarrito() {
        const listaHtml = document.getElementById('cart-items');
        const totalHtml = document.getElementById('cart-total');
        
        if (cart.length === 0) {
            listaHtml.innerHTML = "<p style='text-align:center; padding:20px;'>Tu carrito está vacío.</p>";
            totalHtml.innerText = "0.00";
            return;
        }

        listaHtml.innerHTML = cart.map(c => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:12px; border-bottom:1px solid #eee;">
                <div style="flex: 1;">
                    <span style="font-size:14px; display:block; margin-bottom:4px;">${c.nombre}</span>
                    <span style="font-weight:bold; color:#c5a059;">$${c.precio.toFixed(2)}</span>
                </div>
                <button class="btn-remove" onclick="eliminarDelCarrito(${c.id})">Quitar</button>
            </div>
        `).join('');
        
        const total = cart.reduce((suma, item) => suma + item.precio, 0).toFixed(2);
        totalHtml.innerText = total;
    }

    // 5. WHATSAPP Y FINALIZAR COMPRA
    window.whatsappDirecto = function(nombre) {
        const texto = encodeURIComponent("Hola Grupo Miha, me interesa disponibilidad de: " + nombre);
        window.open(`https://wa.me/${whatsappNumber}?text=${texto}`, '_blank');
    };

    document.getElementById('btn-whatsapp-cart').onclick = function() {
        if (cart.length === 0) return alert("Agrega al menos un perfume antes de finalizar.");
        
        const listaTexto = cart.map(c => "- " + c.nombre).join('%0A');
        const totalFinal = cart.reduce((s, a) => s + a.precio, 0).toFixed(2);
        
        const mensajeFinal = `Hola Grupo Miha, me interesa adquirir los siguientes perfumes originales:%0A${listaTexto}%0A%0ATotal aproximado: $${totalFinal}%0A¿Me confirman existencias?`;
        window.open(`https://wa.me/${whatsappNumber}?text=${mensajeFinal}`, '_blank');
    };

    // 6. INTERFAZ (MODAL, BUSCADOR Y SCROLL)
    const modal = document.getElementById('cart-modal');
    
    document.getElementById('btn-cart').onclick = (e) => {
        e.preventDefault();
        actualizarVistaCarrito();
        modal.style.display = "block";
    };

    document.querySelector('.close').onclick = () => {
        modal.style.display = "none";
    };

    // Cerrar modal si hacen clic fuera de la caja blanca
    window.onclick = (event) => {
        if (event.target == modal) modal.style.display = "none";
    };

    document.getElementById('btn-search').onclick = (e) => {
        e.preventDefault();
        const barra = document.getElementById('search-bar');
        barra.style.display = (barra.style.display === 'none') ? 'block' : 'none';
        if(barra.style.display === 'block') document.getElementById('input-search').focus();
    };

    document.getElementById('input-search').oninput = (e) => {
        const termino = e.target.value.toLowerCase();
        const filtrados = allProducts.filter(p => {
            const titulo = (p.Title || p.Nombre || "").toLowerCase();
            return titulo.includes(termino);
        });
        renderizar(filtrados);
    };
};