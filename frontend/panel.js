document.addEventListener('DOMContentLoaded', () => {
  // RENIEC
  const dniInput = document.getElementById('dniInput');
  const dniBtn = document.getElementById('dniBtn');
  const dniResult = document.getElementById('dniResult');
  const dniError = document.getElementById('dniError');

  const API_RENIEC = '/api/reniec?dni=';

  function renderReniec(data){
    dniResult.innerHTML = '';
    dniError.textContent = '';

    if (!data || (data.coRespuesta && data.coRespuesta !== '0000')) {
      const msg = (data && (data.laRespuesta || data.error || data.body)) || 'Error en la consulta';
      dniError.textContent = msg;
      return;
    }

    // Parseo de lista a mapa clave:valor
    const map = {};
    if (Array.isArray(data.listaDni)) {
      data.listaDni.forEach(line => {
        if (typeof line !== 'string') return;
        const idx = line.indexOf(':');
        if (idx > -1) {
          const key = line.slice(0, idx).trim().toUpperCase();
          let val = line.slice(idx + 1).trim();
          if (key === 'DNI') { val = val.split('-')[0].trim(); }
          map[key] = val;
        }
      });
    }

    // Contenedor principal: foto pequeña + datos a la derecha
    const row = document.createElement('div');
    row.className = 'dni-result-row';

    // Foto pequeña
    const photo = document.createElement('div');
    photo.className = 'photo-small';
    photo.style.justifySelf = 'center';
    photo.style.alignSelf = 'center';
    if (data.imagen) {
      const img = document.createElement('img');
      img.src = 'data:image/jpeg;base64,' + data.imagen;
      img.alt = 'Foto';
      photo.appendChild(img);
    } else {
      photo.innerHTML = '<img alt="Foto" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==" />';
    }

    // Bloque izquierdo: foto + caption (Nombre completo y DNI debajo)
    const left = document.createElement('div');
    left.className = 'dni-left';

    const fullName = [map['NOMBRES'] || '', map['APELLIDOS'] || ''].filter(Boolean).join(' ');
    const nameLine = document.createElement('div');
    nameLine.className = 'name';
    nameLine.textContent = fullName;

    const dniLine = document.createElement('div');
    dniLine.className = 'dni';
    dniLine.textContent = map['DNI'] || '';

    // Orden: foto arriba, nombre al medio, DNI abajo
    left.appendChild(photo);
    if (fullName) left.appendChild(nameLine);
    if (map['DNI']) left.appendChild(dniLine);

    // Datos en columnas clave/valor
    const fields = document.createElement('div');
    fields.className = 'fields';
    const shownKeys = new Set();
    const pushKV = (label, value, keyId) => {
      if (value == null || value === '') return;
      if (keyId) shownKeys.add(keyId);
      const dk = document.createElement('div'); dk.className = 'k'; dk.textContent = label;
      const dv = document.createElement('div'); dv.className = 'v'; dv.textContent = String(value);
      fields.appendChild(dk); fields.appendChild(dv);
    };

    // Orden personalizado prioritario
    const preferredOrder = [
      'DNI', 'NOMBRES', 'APELLIDOS', 'GENERO', 'EDAD', 'ESTATURA',
      'ESTADO CIVIL', 'NIVEL EDUCATIVO', 'DONANTE ORGANOS',
      'PADRE', 'MADRE', 'FECHA NACIMIENTO', 'DIRECCION',
      'DEPARTAMENTO', 'PROVINCIA', 'DISTRITO'
    ];

    // Derivaciones y alias
    // Calcular EDAD si no viene, a partir de FECHA NACIMIENTO (formatos comunes: DD/MM/AAAA o AAAA-MM-DD)
    if (!map['EDAD'] && map['FECHA NACIMIENTO']) {
      const raw = map['FECHA NACIMIENTO'];
      let d = null;
      const m1 = raw.match(/^(\d{2})\/(\d{2})\/(\d{4})$/); // DD/MM/YYYY
      const m2 = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);     // YYYY-MM-DD
      if (m1) d = new Date(parseInt(m1[3],10), parseInt(m1[2],10)-1, parseInt(m1[1],10));
      else if (m2) d = new Date(parseInt(m2[1],10), parseInt(m2[2],10)-1, parseInt(m2[3],10));
      if (d && !isNaN(d.getTime())) {
        const today = new Date();
        let age = today.getFullYear() - d.getFullYear();
        const m = today.getMonth() - d.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < d.getDate())) age--;
        map['EDAD'] = String(age);
      }
    }
    // Aliases de estatura/altura
    if (!map['ESTATURA'] && map['ALTURA']) map['ESTATURA'] = map['ALTURA'];

    // Mostrar en orden preferido
    const labelMap = {
      'DNI':'DNI','NOMBRES':'Nombres','APELLIDOS':'Apellidos','GENERO':'Género','EDAD':'Edad','ESTATURA':'Estatura',
      'ESTADO CIVIL':'Estado Civil','NIVEL EDUCATIVO':'Nivel Educativo','DONANTE ORGANOS':'Donante Órganos',
      'PADRE':'Padre','MADRE':'Madre','FECHA NACIMIENTO':'Fecha de nacimiento','DIRECCION':'Dirección',
      'DEPARTAMENTO':'Departamento','PROVINCIA':'Provincia','DISTRITO':'Distrito'
    };
    preferredOrder.forEach(k => {
      if (map[k] != null && map[k] !== '') pushKV(labelMap[k] || k, map[k], k);
    });

    // Agregar el resto de claves devueltas por la API que no se hayan mostrado aún
    Object.keys(map).sort().forEach(k => {
      if (shownKeys.has(k)) return;
      const label = k.toLowerCase().split(' ').map(w => w ? (w[0].toUpperCase() + w.slice(1)) : w).join(' ');
      pushKV(label, map[k]);
    });

    row.appendChild(left);
    row.appendChild(fields);

    dniResult.innerHTML = '';
    dniResult.appendChild(row);
  }

  async function consultarReniec(){
    dniError.textContent = '';
    dniResult.innerHTML = '';
    const dni = (dniInput?.value || '').trim();
    if(!/^\d{8}$/.test(dni)){
      dniError.textContent = 'Ingresa un DNI válido de 8 dígitos.';
      return;
    }
    dniBtn.disabled = true; dniBtn.textContent = 'Consultando...';
    try{
      const res = await fetch(API_RENIEC + encodeURIComponent(dni));
      if(!res.ok){ throw new Error('Error de red (' + res.status + ')'); }
      const data = await res.json();
      renderReniec(data);
    }catch(err){
      dniError.textContent = err.message || 'Error consultando RENIEC';
    }finally{
      dniBtn.disabled = false; dniBtn.textContent = 'Consultar';
    }
  }

  dniBtn?.addEventListener('click', consultarReniec);

  // Navegación por sidebar ya manejada en panel.html; no se requieren tabs aquí.
});
