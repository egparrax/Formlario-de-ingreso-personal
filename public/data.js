// Catálogo de formularios. Para agregar o quitar opciones, edite solo este archivo.
// Tipos de sección: "encabezado" (barra + texto), "grilla" (casillas en columnas; "unico": solo un ✓),
// "campos" (datos de texto), "modulos" (módulos en 3 columnas por hoja, solo Mi Médico Plus).
// "desc": descripción opcional de cada opción de una grilla (misma posición que "items").
// "descripcion": texto bajo el título del formulario.
// Un formulario con "pendiente": true aparece como "próximamente".
// window.INGRESO.servicios: servicios (parqueadero, ascensor…) con sus datos; "pago": true calcula la forma de pago según la vinculación.
// window.INGRESO.conSello: tipos de personal que llevan recuadro de sello.
// window.INGRESO.firmaTactil: true para mostrar por defecto la firma en pantalla (tablet).
// window.INGRESO: ficha de ingreso de personal (bancos, vinculación, sistemas que se despliegan).
window.LEYENDA = { v: 'Habilitar', x: 'Quitar / no habilitar' };
window.FORMS = {
 "mmp": {
  "nombre": "Mi Médico Plus",
  "sistema": "Mi Médico Plus",
  "archivo": "MiMedicoPlus",
  "titulo": "FORMULARIO DE PERMISOS PARA HABILITACIÓN DE MÓDULOS MI MÉDICO PLUS",
  "secciones": [
   {
    "tipo": "encabezado",
    "titulo": "LISTADO DE MÓDULOS",
    "sub": "Seleccione del siguiente listado los perfiles y secciones a habilitar"
   },
   {
    "tipo": "grilla",
    "id": "p",
    "titulo": "Perfiles de Usuario",
    "cols": 5,
    "items": [
     "ADMINISTRACIÓN",
     "CONTABILIDAD",
     "ADMINISTRADOR FARMACIA",
     "HOSPITALIZACIÓN",
     "RESIDENCIA",
     "QUIRÓFANO",
     "SEGUROS",
     "MÉDICOS",
     "NUTRICIÓN",
     "GERENCIA",
     "BODEGA",
     "INTERFAZ",
     "ADM GENERAL",
     "IMAGEN",
     "LABORATORIO",
     "FACTURACIÓN",
     "EMERGENCIA",
     "TALENTO HUMANO",
     "AUX. CONTABILIDAD I",
     "HISTOPATOLOGÍA",
     "PRESIDENCIA",
     "FACTURACIÓN ADMI.",
     "SECRETARIA CONSULTORIOS",
     "FARMACIA",
     "ADMIN LABORATORIO",
     "AUDITORÍA MÉDICA",
     "PARQUEADERO",
     "ENDOSCOPÍA",
     "AUX. FISIATRÍA",
     "AUX. ENDOSCOPIA"
    ]
   },
   {
    "tipo": "grilla",
    "id": "s",
    "titulo": "Secciones",
    "cols": 5,
    "items": [
     "LAB. CARIAMANGA",
     "LABORATORIO LOJA",
     "BODEGA",
     "CADUCADOS",
     "CONSULTORIOS",
     "EMERGENCIA",
     "ENDOSCOPIA",
     "FARMACIA",
     "HOSP. DÍA",
     "HOSPITAL",
     "IMAGEN",
     "LABORATORIO",
     "NEONATOLOGÍA",
     "QUIRÓFANO",
     "U.C.I"
    ]
   },
   {
    "tipo": "modulos",
    "id": "m",
    "titulo": "Secciones",
    "ui": "Módulos",
    "hojas": [
     [
      [
       {
        "t": "Contabilidad",
        "i": [
         "Plan de cuentas",
         "Libro diario",
         "Libro mayor",
         "Asiento inicial",
         "Mayorizar transacciones",
         "Periodos contables",
         "Estados financieros",
         "Corrección de asientos contables",
         "Consultas"
        ]
       },
       {
        "t": "Ventas",
        "i": [
         "Movimientos",
         "Proformas",
         "Facturación",
         "Facturación de activos fijos",
         "Devoluciones en ventas (NC)",
         "Recibir retenciones",
         "Importar retenciones",
         "Listado de retenciones",
         "Recibir anticipos",
         "Despachar inventario",
         "Facturar inventario despachado",
         "Facturación autoconsumo",
         "Cierre de caja",
         "Administración de cierres de caja",
         "Administración descuentos",
         "Consultas"
        ]
       },
       {
        "t": "Cuentas por Pagar",
        "i": [
         "Administración",
         "Consultas"
        ]
       }
      ],
      [
       {
        "t": "Inventarios y servicios",
        "i": [
         "Clasificación",
         "Servicios de salud",
         "Insumos y medicamentos",
         "Inventario de activos",
         "Adm. de tarifarios",
         "Definición de precios",
         "Movimientos",
         "Despacho a áreas internas",
         "Transferencia de inventario",
         "Ingreso de inventario faltante",
         "Egreso de inventario sobrante",
         "Control de inventario",
         "Conversión de inventario",
         "Kardex de productos",
         "Consultas",
         "Servicios de diagnóstico"
        ]
       },
       {
        "t": "Tesorería",
        "i": [
         "Libro bancos",
         "Conciliaciones",
         "Depósitos de caja",
         "Cheques recibidos",
         "Retiros de bancos"
        ]
       },
       {
        "t": "Tributación",
        "i": [
         "Declaraciones",
         "Anexos",
         "Registrar comprobantes anulados",
         "Verificar comprobantes electrónicos",
         "Comprobantes electrónicos emitidos",
         "Comprobantes recibidos ISYPLUS"
        ]
       }
      ],
      [
       {
        "t": "Compras",
        "i": [
         "Movimientos",
         "Compras de inventario",
         "Registrar gastos",
         "Control de gastos frecuentes",
         "Compras de activos fijos",
         "Liquidaciones de compra",
         "Caja chica",
         "Devoluciones de compras (NC)",
         "Entregar anticipos",
         "Emitir retenciones",
         "Listado de retenciones",
         "Ingresar inventario",
         "Registrar factura de compra",
         "Devolución de inventario",
         "Compras rápidas",
         "Consultas"
        ]
       },
       {
        "t": "Nómina de personal",
        "i": [
         "Datos del personal",
         "Rol de pagos",
         "Anticipos/préstamos a empleados",
         "Décimos sueldos",
         "Distribución de utilidades",
         "Gestión",
         "Solicitudes",
         "Revisión de solicitudes",
         "Definición de rubros del rol",
         "Anexo RDEP",
         "Consultas",
         "Facturación autoconsumo"
        ]
       }
      ]
     ],
     [
      [
       {
        "t": "Emergencia / UCI",
        "i": [
         "Admisión",
         "Cuentas",
         "Máximos y mínimos",
         "Exámenes en hospitalización",
         "Consultas"
        ]
       },
       {
        "t": "Cuentas por Cobrar",
        "i": [
         "Administración",
         "Control de tarjetas de crédito",
         "Consultas"
        ]
       },
       {
        "t": "Nutrición",
        "i": [
         "Control de dietas",
         "Despacho de dietas"
        ]
       },
       {
        "t": "Activos Fijos",
        "i": [
         "Dar de alta",
         "Administración y control",
         "Depreciaciones",
         "Movimientos"
        ]
       },
       {
        "t": "Sistema",
        "i": [
         "Usuarios",
         "Perfiles de usuario",
         "Autorización / Puntos de emisión",
         "Reportes",
         "Configuraciones",
         "Configuración dashboard",
         "Auditoría interna",
         "Temas",
         "Requisitos",
         "Bloqueo de procesos",
         "Consultas"
        ]
       }
      ],
      [
       {
        "t": "Otras",
        "i": [
         "Farmacia",
         "Hosp. del día"
        ]
       },
       {
        "t": "Quirófano",
        "i": [
         "Administración",
         "Parte quirúrgico",
         "Control de quirófano",
         "Máximos y mínimos",
         "Consultas"
        ]
       },
       {
        "t": "Consulta externa",
        "i": [
         "Mi agenda",
         "Agenda de grupo",
         "Mis pacientes"
        ]
       },
       {
        "t": "Referentes",
        "i": [
         "Administración de referentes",
         "Lista de referentes",
         "Consultas"
        ]
       },
       {
        "t": "Neonatología",
        "i": [
         "Admisión",
         "Cuentas",
         "Máximos y mínimos",
         "Consultas"
        ]
       }
      ],
      [
       {
        "t": "Administración clínica",
        "i": [
         "Movimientos",
         "Facturación hospitalaria",
         "Facturación procedimientos",
         "Historia de cuentas",
         "Historia clínica",
         "Seguros",
         "Consultas"
        ]
       },
       {
        "t": "Laboratorios",
        "i": [
         "Pedido",
         "Facturar pedidos",
         "Admin. Laboratorio",
         "Admin. Imágenes",
         "Admin. Lab. Histopat.",
         "Pedido endoscopía",
         "Admin. Endoscopía"
        ]
       },
       {
        "t": "Parqueadero",
        "i": [
         "Facturar parqueadero",
         "Configuraciones",
         "Consultas",
         "Entrega de tarjetas a socios"
        ]
       },
       {
        "t": "Hospital",
        "i": [
         "Admisión",
         "Habitaciones",
         "Dietas de área",
         "Máximos y mínimos",
         "Exámenes en hospitalización",
         "Fisiatría",
         "Consultas"
        ]
       }
      ]
     ]
    ]
   }
  ]
 },
 "avalab": {
  "nombre": "Avalab (Laboratorio)",
  "sistema": "Avalab",
  "archivo": "Avalab",
  "titulo": "FORMULARIO DE PERMISOS PARA USUARIOS DEL SISTEMA AVALAB - LABORATORIO",
  "secciones": [
   {
    "tipo": "grilla",
    "id": "t",
    "titulo": "Tipo de solicitud",
    "cols": 5,
    "unico": true,
    "items": [
     "Creación de usuario",
     "Modificación de permisos",
     "Bloqueo de usuario",
     "Desbloqueo de usuario",
     "Cambio de contraseña"
    ]
   },
   {
    "tipo": "campos",
    "id": "u",
    "titulo": "DATOS DEL USUARIO EN AVALAB",
    "campos": [
     {
      "id": "usuario",
      "label": "Usuario (código):",
      "ph": "Ej.: VLALVAY"
     },
     {
      "id": "nombre",
      "label": "Nombre en el sistema:",
      "ph": "Como aparecerá en Avalab"
     },
     {
      "id": "email",
      "label": "E-mail:",
      "ph": "correo@medilab.com.ec"
     },
     {
      "id": "documento",
      "label": "Documento:",
      "ph": "Cédula / identificación"
     },
     {
      "id": "pie",
      "label": "Pie de firma:",
      "ph": "Ej.: Lcda. Nombre Apellido - Bioquímica",
      "full": true
     }
    ]
   },
   {
    "tipo": "encabezado",
    "titulo": "LISTADO DE PERFILES",
    "sub": "Seleccione el grupo (perfil) y las características a habilitar"
   },
   {
    "tipo": "grilla",
    "id": "g",
    "titulo": "Grupo / Perfil de usuario",
    "cols": 4,
    "unico": true,
    "items": [
     "ADMIN - Administradores",
     "ATEC - ADM_TECNICO",
     "ATICS - SOPORTE_TECNICO",
     "AUDIT - AUDITOR",
     "CONTA - Contabilidad",
     "CTIN - CONTROL INTERNO",
     "RECEP - Recepción",
     "SUPER - Supervisores"
    ]
   },
   {
    "tipo": "grilla",
    "id": "c",
    "titulo": "Características del usuario",
    "cols": 3,
    "items": [
     "Web User",
     "Director",
     "Clave de firma electrónica"
    ]
   }
  ]
 },
 "pacs": {
  "nombre": "PACS (Imagen)",
  "sistema": "PACS",
  "archivo": "PACS",
  "titulo": "FORMULARIO DE PERMISOS PARA USUARIOS DEL SISTEMA PACS - IMAGEN",
  "descripcion": "PACS: Picture Archiving and Communication System (Sistema de Archivo y Comunicación de Imágenes) · Plataforma Eden (Eden Admin)",
  "secciones": [
   {
    "tipo": "grilla",
    "id": "t",
    "titulo": "Tipo de solicitud",
    "cols": 5,
    "unico": true,
    "items": [
     "Creación de usuario",
     "Modificación de permisos",
     "Bloqueo de usuario",
     "Desbloqueo de usuario",
     "Cambio de contraseña"
    ]
   },
   {
    "tipo": "campos",
    "id": "u",
    "titulo": "DATOS GENERALES DEL USUARIO (GENERAL DATA)",
    "campos": [
     {
      "id": "nombre",
      "label": "Nombre:",
      "ph": "Name"
     },
     {
      "id": "apellido",
      "label": "Apellido:",
      "ph": "Last name"
     },
     {
      "id": "apellido2",
      "label": "Segundo apellido:",
      "ph": "Opcional"
     },
     {
      "id": "telefono",
      "label": "Teléfono (+593):",
      "ph": "09XXXXXXXX"
     },
     {
      "id": "email",
      "label": "E-mail:",
      "ph": "correo del usuario",
      "full": true
     }
    ]
   },
   {
    "tipo": "grilla",
    "id": "ge",
    "titulo": "Género (Gender)",
    "cols": 4,
    "unico": true,
    "items": [
     "Masculino (Male)",
     "Femenino (Female)"
    ]
   },
   {
    "tipo": "grilla",
    "id": "fa",
    "titulo": "Instalación del usuario (Select facility)",
    "cols": 4,
    "unico": true,
    "items": [
     "Migración - Medilab",
     "Clínica MEDILAB - Ecuador"
    ]
   },
   {
    "tipo": "encabezado",
    "titulo": "PRODUCTOS Y PERFILES",
    "sub": "Asocie el usuario a los productos y elija un perfil por producto"
   },
   {
    "tipo": "grilla",
    "id": "pr",
    "titulo": "Productos (Associate user to products)",
    "cols": 2,
    "items": [
     "Eden PACS",
     "Eden Management",
     "Eden Intelligence",
     "Admin Panel (Eden Admin)"
    ],
    "desc": [
     "Diagnóstico y análisis de estudios. Elija el perfil abajo.",
     "Operación y gestión de la organización. Elija el perfil abajo.",
     "Transparencia y trazabilidad (reportes). Perfil: Administrador.",
     "Administración de usuarios. Perfil: Admin."
    ]
   },
   {
    "tipo": "grilla",
    "id": "rp",
    "titulo": "Perfil en Eden PACS",
    "cols": 2,
    "unico": true,
    "items": [
     "Radiólogo administrador (Radiologist admin)",
     "Radiólogo (Radiologist)",
     "Técnico de radiología (Radiology technician)",
     "Solo lectura (Read only)",
     "Administrador (Administrator)",
     "Médico referente (Referring physician)"
    ],
    "desc": [
     "Combina los permisos de Radiólogo y de Administrador.",
     "Guarda mediciones, escribe y firma informes. Incluye permisos de Técnico de radiología.",
     "Solo ve, descarga, envía y edita información de estudios y pacientes.",
     "Solo ve, descarga y envía información; no puede editar.",
     "Puede eliminar o unir estudios no firmados. Incluye permisos de Técnico de radiología.",
     "Permisos de solo lectura; se le pueden asignar estudios."
    ]
   },
   {
    "tipo": "grilla",
    "id": "rm",
    "titulo": "Perfil en Eden Management",
    "cols": 3,
    "unico": true,
    "items": [
     "Administrador (Administrator)",
     "Solo lectura (Read only)",
     "Recepcionista (Receptionist)"
    ]
   },
   {
    "tipo": "encabezado",
    "titulo": "PERMISOS DE LA CUENTA (ACCOUNT PERMISSIONS)",
    "sub": "Marque los permisos y lo que el usuario podrá ver"
   },
   {
    "tipo": "grilla",
    "id": "ap",
    "titulo": "Opciones de la cuenta",
    "cols": 2,
    "items": [
     "Permitir revisión de estudios (Allow review of studies)",
     "Crear y administrar listas personalizadas (Custom lists)"
    ]
   },
   {
    "tipo": "grilla",
    "id": "mo",
    "titulo": "Modalidades que puede ver",
    "cols": 4,
    "items": [
     "TODAS LAS MODALIDADES",
     "CR - Radiografía computarizada",
     "CT - Tomografía computarizada",
     "DX - Radiografía digital",
     "KO - Selección de objetos clave",
     "MG - Mamografía",
     "MR - Resonancia magnética",
     "NO-DICOM - Objeto no DICOM",
     "OT - Otro",
     "OTHER - Otro",
     "PR - Estado de presentación",
     "SEG - Segmentación",
     "SR - Documento SR",
     "US - Ultrasonido"
    ]
   },
   {
    "tipo": "grilla",
    "id": "fv",
    "titulo": "Instalaciones cuyos estudios puede ver",
    "cols": 3,
    "items": [
     "TODAS LAS INSTALACIONES",
     "Migración - Medilab",
     "Clínica MEDILAB - Ecuador"
    ]
   },
   {
    "tipo": "grilla",
    "id": "ra",
    "titulo": "Estudios asignados a radiólogos que puede ver",
    "cols": 3,
    "items": [
     "TODOS LOS RADIÓLOGOS",
     "Sin asignar (Unassigned)",
     "Radiólogos específicos (detallar abajo)"
    ]
   },
   {
    "tipo": "campos",
    "id": "rd",
    "titulo": "RADIÓLOGOS ESPECÍFICOS",
    "campos": [
     {
      "id": "lista",
      "label": "Radiólogos:",
      "ph": "Nombres de los radiólogos cuyos estudios podrá ver",
      "full": true
     }
    ]
   }
  ]
 },
 "zk": {
  "nombre": "Control de accesos (ZKTeco)",
  "sistema": "Control de accesos ZKTeco",
  "archivo": "ControlAccesos",
  "titulo": "FORMULARIO DE PERMISOS DE CONTROL DE ACCESOS FÍSICOS - ZKTECO",
  "descripcion": "Lectores SenseFace 2A · Control de acceso / Desbloqueo remoto",
  "secciones": [
   {
    "tipo": "grilla",
    "id": "t",
    "titulo": "Tipo de solicitud",
    "cols": 4,
    "unico": true,
    "items": [
     "Alta de acceso",
     "Modificación de puertas",
     "Baja de acceso",
     "Cambio de tarjeta / rostro"
    ]
   },
   {
    "tipo": "encabezado",
    "titulo": "PUERTAS / LECTORES",
    "sub": "Marque las puertas a las que tendrá acceso"
   },
   {
    "tipo": "grilla",
    "id": "pu",
    "titulo": "Puertas habilitadas",
    "cols": 3,
    "items": [
     "TODAS LAS PUERTAS",
     "Administración",
     "Quirófano externo (QX EXT)",
     "UCI",
     "Neonatología (Neo)",
     "Emergencia interna",
     "Quirófano interno (QX INT)",
     "Emergencia externa",
     "Imagen",
     "Subsuelo 2 (S2-SUBSUELO2)",
     "Subsuelo 1 (S1-SUBSUELO1)",
     "Hospitalización"
    ]
   },
   {
    "tipo": "grilla",
    "id": "me",
    "titulo": "Método de verificación",
    "cols": 4,
    "items": [
     "Rostro",
     "Palma",
     "Tarjeta",
     "Clave"
    ]
   },
   {
    "tipo": "campos",
    "id": "d",
    "titulo": "DATOS DEL ACCESO",
    "campos": [
     {
      "id": "codigo",
      "label": "ID de usuario:",
      "ph": "Código en ZKTeco"
     },
     {
      "id": "tarjeta",
      "label": "N.º de tarjeta:",
      "ph": "Si aplica"
     },
     {
      "id": "horario",
      "label": "Horario de acceso:",
      "ph": "Ej.: 24 horas / Lun-Vie 07:00-19:00",
      "full": true
     }
    ]
   }
  ]
 },
 "bio": {
  "nombre": "Reloj biométrico",
  "sistema": "Reloj biométrico",
  "archivo": "Biometrico",
  "titulo": "FORMULARIO DE REGISTRO EN RELOJ BIOMÉTRICO (ASISTENCIA)",
  "descripcion": "Solo para personal con relación de dependencia (a rol)",
  "secciones": [
   {
    "tipo": "grilla",
    "id": "t",
    "titulo": "Tipo de solicitud",
    "cols": 4,
    "unico": true,
    "items": [
     "Registro nuevo",
     "Actualización de datos",
     "Cambio de horario",
     "Eliminación del registro"
    ]
   },
   {
    "tipo": "grilla",
    "id": "me",
    "titulo": "Método de marcación",
    "cols": 4,
    "items": [
     "Rostro",
     "Palma",
     "Tarjeta",
     "Clave"
    ]
   },
   {
    "tipo": "campos",
    "id": "d",
    "titulo": "DATOS PARA EL BIOMÉTRICO",
    "campos": [
     {
      "id": "codigo",
      "label": "Código empleado:",
      "ph": "ID en el reloj"
     },
     {
      "id": "departamento",
      "label": "Departamento:",
      "ph": "Área / departamento"
     },
     {
      "id": "horario",
      "label": "Horario / turno:",
      "ph": "Ej.: Lun-Vie 08:00-17:00",
      "full": true
     }
    ]
   }
  ]
 }
};

window.INGRESO = {
 "nombre": "Ingreso de personal",
 "titulo": "FICHA DE INGRESO DE PERSONAL Y HABILITACIÓN DE ACCESOS",
 "codigo": "Formulario MMP-001",
 "tiposPersonal": [
  "Médico/a general",
  "Médico/a especialista",
  "Tecnólogo/a médico",
  "Enfermero/a",
  "Auxiliar de enfermería",
  "Administrativo/a",
  "Otro"
 ],
 "estadosCiviles": [
  "Soltero/a",
  "Casado/a",
  "Unión de hecho",
  "Divorciado/a",
  "Viudo/a"
 ],
 "vinculacion": [
  {
   "id": "rol",
   "label": "A rol (relación de dependencia)"
  },
  {
   "id": "sp",
   "label": "Servicios profesionales / facturación"
  }
 ],
 "bancos": [
  "Banco de Loja",
  "Banco Pichincha",
  "Cooperativa CoopMego",
  "Cooperativa JEP",
  "Banco de Guayaquil",
  "Otro"
 ],
 "tiposCuenta": [
  "Ahorros",
  "Corriente"
 ],
 "sistemas": [
  {
   "id": "mmp",
   "label": "Mi Médico Plus",
   "desc": "Sistema hospitalario: perfiles, secciones y módulos"
  },
  {
   "id": "avalab",
   "label": "Avalab",
   "desc": "Sistema de laboratorio"
  },
  {
   "id": "pacs",
   "label": "PACS Eden",
   "desc": "Imagen: Picture Archiving and Communication System"
  },
  {
   "id": "bio",
   "label": "Registro biométrico",
   "desc": "Reloj de asistencia",
   "soloRol": true
  },
  {
   "id": "zk",
   "label": "Controles de acceso",
   "desc": "Puertas ZKTeco (SenseFace 2A)"
  }
 ],
 "firmas": [
  {
   "k": "col",
   "t": "Colaborador",
   "name": "firmaCol",
   "sello": true
  },
  {
   "k": "sol",
   "t": "Solicitado por",
   "name": "solicita"
  },
  {
   "k": "aut",
   "t": "Autorizado por (Director Médico)",
   "name": "autorizaDir",
   "def": "Dr. Fabián Lozano Samaniego - Director Médico"
  },
  {
   "k": "eje",
   "t": "Ejecutado por (TIC'S)",
   "name": "ejecuta"
  }
 ],
 "conSello": [
  "Médico/a general",
  "Médico/a especialista",
  "Tecnólogo/a médico",
  "Enfermero/a",
  "Auxiliar de enfermería"
 ],
 "firmaTactil": false,
 "pagos": {
  "rol": "Descuento automático en rol de pagos",
  "sp": "Pago en ventanilla"
 },
 "servicios": [
  {
   "id": "parq",
   "label": "Parqueadero",
   "desc": "Uso del parqueadero de la clínica",
   "pago": true,
   "campos": [
    {
     "id": "disp",
     "label": "Tipo de dispositivo",
     "tipo": "radio",
     "opciones": [
      "Tag",
      "Llavero",
      "Tarjeta"
     ]
    },
    {
     "id": "num",
     "label": "Número de tarjeta / dispositivo",
     "im": "numeric"
    },
    {
     "id": "fecha",
     "label": "Fecha de ingreso / entrega",
     "tipo": "date"
    }
   ]
  },
  {
   "id": "asc",
   "label": "Ascensor",
   "desc": "Uso del ascensor con tarjeta",
   "campos": [
    {
     "id": "num",
     "label": "Número de tarjeta",
     "im": "numeric"
    },
    {
     "id": "fecha",
     "label": "Fecha de entrega de tarjeta",
     "tipo": "date"
    }
   ]
  }
 ]
};
