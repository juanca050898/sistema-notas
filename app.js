// app.js

// URL entregada por Google Apps Script tras el despliegue
const URL_API_GOOGLE = "https://script.google.com/macros/s/AKfycbz2HGwCi3hkMn2_j330dPcgFmehliSegsN3DQDIpyvTY4kbVhCFEHx378JcxHjFpTsTfw/exec"; 

const ESTRUCTURA_CURRICULAR = {
    "Matemática": {
        "C1": "Resuelve problemas de cantidad.",
        "C2": "Resuelve problemas de regularidad, equivalencia y cambio.",
        "C3": "Resuelve problemas de forma, movimiento y localización.",
        "C4": "Resuelve problemas de gestión de datos e incertidumbre."
    },
    "Comunicación": {
        "C1": "Se comunica oralmente en su lengua materna.",
        "C2": "Lee diversos tipos de textos escritos en su lengua materna.",
        "C3": "Escribe diversos tipos de textos en su lengua materna."
    },
    "Inglés": {
        "C1": "Se comunica oralmente en inglés como lengua extranjera.",
        "C2": "Lee diversos tipos de textos en inglés.",
        "C3": "Escribe diversos tipos de textos en inglés."
    },
    "Arte y Cultura": {
        "C1": "Aprecia de manera crítica manifestaciones artístico-culturales.",
        "C2": "Crea proyectos desde los lenguajes artísticos."
    },
    "Ciencias Sociales": {
        "C1": "Construye interpretaciones históricas.",
        "C2": "Gestiona responsablemente el espacio y el ambiente.",
        "C3": "Gestiona responsablemente los recursos económicos."
    },
    "DPCC": {
        "C1": "Construye su identidad.",
        "C2": "Convive y participa democráticamente en la búsqueda del bien común."
    },
    "Educación Física": {
        "C1": "Se desenvuelve de manera autónoma a través de su motricidad.",
        "C2": "Asume una vida saludable.",
        "C3": "Interactúa a través de sus habilidades sociomotrices."
    },
    "Educación Religiosa": {
        "C1": "Construye su identidad como persona humana amada por Dios...",
        "C2": "Asume la experiencia del encuentro personal y comunitario con Dios..."
    },
    "Ciencia y Tecnología": {
        "C1": "Indaga mediante métodos científicos para construir conocimientos.",
        "C2": "Explica el mundo físico basándose en conocimientos sobre seres vivos...",
        "C3": "Diseña y construye soluciones tecnológicas para resolver problemas."
    },
    "EPT": {
        "C1": "Gestiona proyectos de emprendimiento económico o social."
    },
    "Competencias Transversales": {
        "T1": "Se desenvuelve en los entornos virtuales generados por las TIC.",
        "T2": "Gestiona su aprendizaje de manera autónoma."
    },
    "Comportamiento": {
        "B1": "Muestra conductas de respeto, tolerancia y responsabilidad en el aula."
    }
};

let alumnoActivo = null;

function actualizarListaEstudiantes() {
    const aula = document.getElementById('ui-aula').value;
    const contenedorLista = document.getElementById('ui-lista-alumnos');
    contenedorLista.innerHTML = "";
    alumnoActivo = null;

    if (!aula || !PADRON_ESTUDIANTES[aula]) return;

    PADRON_ESTUDIANTES[aula].forEach(estudiante => {
        let li = document.createElement('li');
        li.innerText = estudiante.nombre;
        li.onclick = () => {
            document.querySelectorAll('.student-viewer li').forEach(el => el.classList.remove('active-student'));
            li.classList.add('active-student');
            alumnoActivo = estudiante;
            document.getElementById('ui-eval-header').innerText = `Evaluando a: ${estudiante.nombre}`;
            construirFormularioCompetencias();
        };
        contenedorLista.appendChild(li);
    });
}

function construirFormularioCompetencias() {
    const area = document.getElementById('ui-area').value;
    const wrapper = document.getElementById('ui-dinamico-competencias');
    wrapper.innerHTML = "";

    if (!area || !alumnoActivo) return;

    const competencias = ESTRUCTURA_CURRICULAR[area];
    for (let cod in competencias) {
        let div = document.createElement('div');
        div.className = 'competencia-block';
        div.innerHTML = `
            <div style="margin-top:8px;"><strong>${cod}</strong></div>
            <div>
                <select id="sel-nota-${cod}">
                    <option value="A">A</option>
                    <option value="AD">AD</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                </select>
            </div>
            <div>
                <textarea id="txa-concl-${cod}" rows="2" placeholder="Conclusión cualitativa: ${competencias[cod]}"></textarea>
            </div>
        `;
        wrapper.appendChild(div);
    }
}

function ejecutarSincronizacionNube() {
    if (!alumnoActivo) return alert("Error: Seleccione un estudiante de la lista.");
    const area = document.getElementById('ui-area').value;
    if (!area) return alert("Error: Seleccione el área curricular a evaluar.");

    const evaluaciones = [];
    const competencias = ESTRUCTURA_CURRICULAR[area];

    for (let cod in competencias) {
        evaluaciones.push({
            competencia: cod,
            nota: document.getElementById(`sel-nota-${cod}`).value,
            conclusion: document.getElementById(`txa-concl-${cod}`).value.trim()
        });
    }

    const payload = {
        action: "guardar",
        dni: alumnoActivo.dni,
        estudiante: alumnoActivo.nombre,
        grado: document.getElementById('ui-aula').value,
        area: area,
        profesor: document.getElementById('ui-profesor').value || "Docente de Aula",
        evaluaciones: evaluaciones
    };

    fetch(URL_API_GOOGLE, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    }).then(() => {
        alert(`Éxito: Calificaciones de ${area} sincronizadas para ${alumnoActivo.nombre}.`);
    }).catch(err => alert("Falla crítica de red: " + err));
}

function ejecutarDescargaBoleta() {
    if (!alumnoActivo) return alert("Seleccione un estudiante para procesar la boleta.");
    if (!URL_API_GOOGLE || URL_API_GOOGLE.includes("TU_URL")) return alert("Configure la URL de la API de Google en app.js");

    document.getElementById('pdf-lbl-nombre').innerText = alumnoActivo.nombre;
    document.getElementById('pdf-lbl-dni').innerText = alumnoActivo.dni;
    document.getElementById('pdf-lbl-aula').innerText = document.getElementById('ui-aula').value;

    fetch(`${URL_API_GOOGLE}?action=leerCompleto&dni=${alumnoActivo.dni}`)
    .then(res => res.json())
    .then(dataCloud => {
        const tbodyP1 = document.getElementById('pdf-tbody-p1');
        const tbodyP2 = document.getElementById('pdf-tbody-p2');
        tbodyP1.innerHTML = ""; tbodyP2.innerHTML = "";

        let areaIndex = 0;
        // Paginación balanceada para garantizar exactamente 2 páginas
        for (let area in ESTRUCTURA_CURRICULAR) {
            let targetTable = (areaIndex < 6) ? tbodyP1 : tbodyP2;
            let totalCompArea = Object.keys(ESTRUCTURA_CURRICULAR[area]).length;
            let firstRow = true;

            for (let cod in ESTRUCTURA_CURRICULAR[area]) {
                let match = (dataCloud[area] || []).find(x => x.comp === cod);
                let notaFinal = match ? match.nota : "-";
                let conclusionFinal = match ? match.concl : "(No registrada por el docente)";

                let tr = document.createElement('tr');
                tr.innerHTML = `
                    ${firstRow ? `<td rowspan="${totalCompArea}"><strong>${area}</strong></td>` : ''}
                    <td class="center-text">${cod}</td>
                    <td class="center-text">${notaFinal}</td>
                    <td>${conclusionFinal}</td>
                `;
                targetTable.appendChild(tr);
                firstRow = false;
            }
            areaIndex++;
        }

        const engine = document.getElementById('boleta-render-engine');
        engine.style.display = "block";
        
        html2pdf().from(engine).set({
            margin: 0,
            filename: `Boleta_Notas_2026_${alumnoActivo.dni}.pdf`,
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        }).save().then(() => {
            engine.style.display = "none";
        });
    }).catch(err => alert("Error al recuperar el historial consolidado: " + err));
}