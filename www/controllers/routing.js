var storeImages = "";
var timeoutBT = null;
var startInitPluginOffert = false;
var picker;
var mac_address;
var modalAgregarMonederoShow = false;
var journeyMode = false;
var varProyect = "arcus";
var TOKEN_DEVICE_BILLPOCKET = "";

var app = angular.module('App', ['ngRoute', 'ngTouch', 'angucomplete', 'pascalprecht.translate', 'firebase',
	'interceptors.auth', 'interceptors.auth.service',
	'app.usuarios', 'app.usuarios.service',
	'app.dialog', 'app.header',
	'app.constantVM', 'app.factoryVM', 'ngSanitize', 'ngJoyRide', 'ui.bootstrap', 'gm.datepickerMultiSelect', 'ngMask', 'app.service.datecsprinter', 'app.sync', 'app.printService', '720kb.socialshare', 'app.scan', 'app.service.order']);//,'ionic','ngCordova','ngThread'



app.filter('capitalize', function () {
	return function (input, all) {
		var reg = (all) ? /([^\W_]+[^\s-]*) */g : /([^\W_]+[^\s-]*)/;
		return (!!input) ? input.replace(reg, function (txt) { return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase(); }) : '';
	}
});
app.filter('customCurrency', ["$filter", function ($filter) {
	return function (amount, currencySymbol) {
		var currency = $filter('currency');

		if (amount < 0) {
			return currency(amount, currencySymbol).replace("-", "(") + ')'
		}

		return currency(amount, currencySymbol);
	};
}]);

var inicioCatalogos = 0;
var pruebaVar;

var timeOutTDC;
app.directive('myEnter', function () {
	return function (scope, element, attrs) {
		element.bind("keydown keypress", function (event) {
			if (event.which === 13) {
				scope.$apply(function () {
					scope.$eval(attrs.myEnter);
				});

				event.preventDefault();
			}
		});
	};
});

app.directive('htmldiv', function ($compile, $parse) {
	return {
		restrict: 'E',
		link: function (scope, element, attr) {
			scope.$watch(function (scope) {
				// watch the 'compile' expression for changes
				return scope.$eval(attr.content);
			}, function () {
				element.html($parse(attr.content)(scope));
				$compile(element.contents())(scope);
			}, true);
		}
	}
});

//Carga de combo deposito
app.directive('postRepeatHours', function () {
	return function (scope, element, attrs) {
		if (scope.$last) {
			scope.loadHourOrMinutes(true);
		}
	};
});
//Carga de combo deposito
app.directive('postRepeatMinute', function () {
	return function (scope, element, attrs) {
		if (scope.$last) {
			scope.loadHourOrMinutes(false);
		}
	};
});

var firstTimeRoutes = localStorage.getItem("firstTimeRoutes");

//Constantes para tipos de entraada de caja
var TIPO_VENTA = 1;
var TIPO_ABONO = 2;
var TIPO_FONDO_CAJA = 3;
var TIPO_P_S = 4;
var TIPO_P_T_A = 5;
var TIPO_OTROS = 6;
var TIPO_WIFI = 7;
var TIPO_T_E = 8;
var TIPO_SUPER_MULTIPLICADOR = 9;
var TIPO_GANA_GOL = 10;

app.config(function ($routeProvider, $httpProvider, $translateProvider) {

	$httpProvider.defaults.headers.get = { 'Access-Control-Allow-Origin': '*' };
	$httpProvider.defaults.headers.get = { 'Access-Control-Request-Headers': 'X-Requested-With, accept, content-type' };
	$httpProvider.defaults.headers.get = { 'Access-Control-Allow-Methods': 'GET, POST' };
	$httpProvider.defaults.headers.get = { 'dataType': 'jsonp' };

	$routeProvider
		.when('/', {
			templateUrl: 'views/loadApp.html',
			controller: 'loadAppController'//Este controlador esta en registro_controller.js
		})
		.when('/home', {
			templateUrl: 'views/home.html',
			controller: 'homeController'
		})
		.when('/edit', {
			templateUrl: 'views/edit_tienda.html',
			controller: 'editTiendaController'
		})
		.when('/sales', {
			templateUrl: 'views/sales.html',
			controller: 'salesController'
		})
		.when('/ofertas', {
			templateUrl: 'views/ofertas.html',
			controller: 'ofertasController'
		})
		.when('/ofertas_tontas', {
			templateUrl: 'views/folletos_ofertas.html',
			controller: 'folletosController'
		})

		.when('/nueva-oferta', {
			templateUrl: 'views/nueva-oferta.html',
			controller: 'ofertasNewController'
		})
		/*.when('/mi-negocio', {
			templateUrl : 'views/minegocio.html',
			controller  : 'minegocioController'
		})*/
		.when('/mi-negocio', {
			templateUrl: 'views/minegocio_new.html',
			controller: 'minegocioController'
		})
		.when('/mi-negocio-movimientos-bolsa', {
			templateUrl: 'views/minegocio_movimientos_bolsa.html',
			controller: 'minegocioController'
		})
		.when('/mi-negocio-actividad', {
			templateUrl: 'views/minegocio_actividad.html',
			controller: 'minegocioController'
		})
		.when('/mi-negocio-mosaico', {
			templateUrl: 'views/minegocio_mosaico.html',
			controller: 'menuNegocioController'
		})
		.when('/mi-negocio-detalle', {
			templateUrl: 'views/detalle_minegocio.html',
			controller: 'minegocioDetalleController'
		})
		.when('/mi-negocio-detalle-history', {
			templateUrl: 'views/detalle_minegocio_history.html',
			controller: 'minegocioDetalleController'
		})
		.when('/mi-negocio-repTA', {
			templateUrl: 'views/detalle_minegocio_reporteTA.html',
			controller: 'minegocioDetalleController'
		})
		.when('/mi-negocio-repBE', {
			templateUrl: 'views/detalle_minegocio_reporteBE.html',
			controller: 'minegocioDetalleController'
		})
		.when('/bolsa-electronica', {
			templateUrl: 'views/deposit_view.html',
			controller: 'depositController'
		})
		.when('/reporte-deposito', {
			templateUrl: 'views/reporte_deposito_view.html',
			controller: 'depositController'
		})
		.when('/reporte-deposito-oxxo', {
			templateUrl: 'views/reporte_deposito_oxxo.html',
			controller: 'depositOxxoController'
		})
		.when('/academia-vm', {
			templateUrl: 'views/academia_vm.html',
			controller: 'academiaVMController'
		})
		.when('/red-vm', {
			templateUrl: 'views/red_vm.html',
			controller: 'redVMController'
		})
		.when('/chat-bot', {
			templateUrl: 'views/chat-bot.html',
			controller: 'chatController'
		})
		.when('/tarjetas-electronicas', {
			templateUrl: 'views/TE/tarjetas_electronicas.html',
			controller: 'tarjetasElectronicasController'
		})
		.when('/registro', {
			templateUrl: 'views/registro.html',
			controller: 'registroController'
		})
		.when('/registro_nuevo', {
			templateUrl: 'views/registroForm.html',
			controller: 'registroController'
		})
		.when('/compras', {
			templateUrl: 'views/compras.html',
			controller: 'comprasController'
		})
		.when('/inventario_menu', {
			templateUrl: 'views/Inventario/inventario_menu.html',
			controller: 'menuInventarioController'
		})
		.when('/inventario', {
			templateUrl: 'views/Inventario/inventario.html',
			controller: 'inventarioController'
		})
		.when('/inventario_ajustes', {
			templateUrl: 'views/Inventario/inventario_ajustes.html',
			controller: 'inventarioAjustesController'
		})
		.when('/inventario_registro', {
			templateUrl: 'views/Inventario/inventario_registro.html',
			controller: 'inventarioRegistroController'
		})
		.when('/listas', {
			templateUrl: 'views/listas.html',
			controller: 'listaController'
		})
		.when('/sales2', {
			templateUrl: 'views/sales2.html',
			controller: 'salesController'
		})
		//.when('/splash', {
		//	templateUrl : 'views/splash.html',
		//	controller 	: 'splashController'
		//})
		.when('/configuracion', {
			templateUrl: 'views/configuracion.html',
			controller: 'configuracionController'
		})
		.when('/notificaciones', {
			templateUrl: 'views/notificaciones.html',
			controller: 'notificacionesController'
		})
		.when('/clientes', {
			templateUrl: 'views/fiado.html',
			controller: 'clientesController'
		})
		.when('/corteCaja', {
			templateUrl: 'views/corteCaja2.html',
			controller: 'corteCajaController'
		})
		.when('/cupones', {
			templateUrl: 'views/cupones.html',
			controller: 'cuponesController'
		})

		.when('/retos', {
			templateUrl: 'views/retos_v2.html',
			controller: 'retosControllerV2'
		})
		.when('/salidas-inventario', {
			templateUrl: 'views/Inventario/inventario_salidas.html',
			controller: 'salidasInventarioController'
		})

		.when('/entradas-inventario', {
			templateUrl: 'views/Inventario/inventario_entradas.html',
			controller: 'entradasInventarioController'
		})
		.when('/transacciones-tc', {
			templateUrl: 'views/transacciones-qpay.html',
			controller: 'transaccionesQpayController'
		})
		.when('/planesTelcel', {
			templateUrl: 'views/PlanesTelcel/planesTelcel.html',
			controller: 'planesTelcelController'
		})
		.when('/planesPreferenciales', {
			templateUrl: 'views/PlanesTelcel/planesPreferenciales.html',
			controller: 'planesPreferencialesController'
		})
		.when('/planesPreferenciales', {
			templateUrl: 'views/PlanesTelcel/planesPreferenciales.html',
			controller: 'planesPreferencialesController'
		})
		.when('/credito', {
			templateUrl: 'views/Creditos/credito.html',
			controller: 'creditoController'
		})
		.when('/formulario-kubo', {
			templateUrl: 'views/Creditos/kubo/formulario.html',
			controller: 'formularioController'
		})
		.when('/pagoConsulta-kubo', {
			templateUrl: 'views/Creditos/kubo/pagoConsulta.html',
			controller: 'pagoConsultaController'
		})
		.when('/tablaPagos-kubo', {
			templateUrl: 'views/Creditos/kubo/tablaPagos.html',
			controller: 'tablaPagosController'
		})
		.when('/formulario-fincaja', {
			templateUrl: 'views/Creditos/fincaja/formulario.html',
			controller: 'formularioFcController'
		})
		.when('/pagoConsulta-fincaja', {
			templateUrl: 'views/Creditos/fincaja/pagoConsulta.html',
			controller: 'pagoConsultaFcController'
		})
		.when('/tablaPagos-fincaja', {
			templateUrl: 'views/Creditos/fincaja/tablaPagos.html',
			controller: 'tablaPagosFcController'
		})
		.when('/perfilRegistro', {
			templateUrl: 'views/perfilRegistro.html',
			controller: 'perfilController'
		})
		.when('/perfil', {
			templateUrl: 'views/perfil.html',
			controller: 'perfilController'
		})
		.when('/bolsa_fabricante', {
			templateUrl: 'views/bolsa_fabricante.html',
			controller: 'bolsa_fabricante_controller'
		})
		.when('/bolsa_recargas', {
			templateUrl: 'views/bolsa_recargas.html',
			controller: 'bolsa_fabricante_controller'
		})
		.when('/bolsa_movimientosRed', {
			templateUrl: 'views/bolsa_movimientosRed.html',
			controller: 'movimientosRedController'
		})
		.when('/transaccionesRedes', {
			templateUrl: 'views/transaccionesRed.html',
			controller: 'transaccionesRedesController'
		})
		.when('/compraLector', {
			templateUrl: 'views/compraLector.html',
			controller: 'compraLector'
		})
		.when('/barabaras', {
			templateUrl: 'views/barabaras.html',
			controller: 'barabarasController'
		})
		.when('/recarga_tarjetas', {
			templateUrl: 'views/recarga_tarjetas.html',
			controller: 'recarga_tarjetas_controller'
		})
		.when('/recargaTA', {
			templateUrl: 'views/recargaTA/recargaTA.html',
			controller: 'recargaTA_controller'
		})
		.when('/suscripcion_vigencia', {
			templateUrl: 'views/suscripcion/suscripcion_vigencia.html',
			controller: 'suscripcionVigencia_controller'
		})
		.when('/suscripcion_compra', {
			templateUrl: 'views/suscripcion/suscripcion_compra.html',
			controller: 'suscripcionCompra_controller'
		})
		.when('/telepeajes', {
			templateUrl: 'views/telepeajes.html',
			controller: 'telepeajesController'
		})
		.when('/pagoServicio', {
			templateUrl: 'views/PS/pagoServicios.html',
			controller: 'ps_controller'
		})
		.when('/pedidos', {
			templateUrl: 'views/pedidos/pedidos.html',
			controller: 'pedidos_controller',
			css: 'css/pedidos/pedidos.css'
		})
		.when('/shareAppO2go', {
			templateUrl: 'views/pedidos/invitar_pedidos.html',
			controller: 'invitarPedidoController',
			css: 'css/pedidos/pedidos.css'
		})
		.when('/shareApp', {
			templateUrl: 'views/invitar.html',
			controller: 'invitarController'
		})
		.otherwise({
			redirectTo: '/'
		});
	// Registra el interceptor para validar que el usuario esté autenticado.
	$httpProvider.interceptors.push('authInterceptor');

	$translateProvider.useSanitizeValueStrategy('escape'); // gestion des caractères d’échappement
	$translateProvider.useStaticFilesLoader({ prefix: 'Idiomas/', suffix: '.json' }); // chargement des fichiers de langues
	$translateProvider.registerAvailableLanguageKeys(['esp', 'fr'],
		{
			'esp': 'fr',
			'fr_FR': 'fr',
			'en': 'fr'
		}) // définition des langues disponibles

		.determinePreferredLanguage('esp'); // sélection de la langue du système

	$translateProvider.use('esp');

	console.log("$translateProvider.use", $translateProvider.use());

});

var cb = null;
var dbSql = null;
var dbSqlSync = null;
idAppMovil = 37; //Id de la aplicacion Back
versionApp = "1.6.8";
versionServicesApp = "3.0.0";
lastAppVersion = null;
//Guarda la información utilizada en los servicios
infoService = {};

var databaseUrl = "";

var idTienda = null;

var desdoc = null;
var inventoryView = null;
var inventoryMasterView = null;
var categories;
var replicateChannels = "Public,D00,D00/VMSTR01_" + idTienda + ",D00/VMSTR01_" + idTienda + "/1,Store/VMSTR01_" + idTienda;

//Banderas para la sincronización couch
var startSynchronize = null;
var statusPullCouchBase = false;
var statusPushCouchBase = false;

//10-08-2017 bandera para guardar session en firebase
var startSaveSession = 0;

//Banderas para la sincronización servicios
var synced = false;
var startInitSyncedInventary = false;
var startInitSyncedSales = false;
var printer = {
	//'model': "Printer001",
	'models': ["SPP-R200III", "Printer001", "BlueTooth Printer", "58HB2", "58C"],
	'macAddress': "",
	'name': "",
	'connected': false,
	'available': false,
	'intType': "0", //Interface Type 0: Bluetooth 1: Ethernet 2: USB 3: Wi-fi 4:Wi-fi Direct 5: Bluetooth Low Energy
	'claimTimeout': 3000,
}

//Variable para el manejo del error en la carga del inventario
var errorDescargaInventario = false;

var DescargaCatalogosAutomatica = function (querysJson) {
	console.log("Se va a cerrar la capa gris por DescargaCatalogosAutomatica");
	$('#modalLoading').modal('hide');
	if (querysJson == "null") {
		showMessage("No hay actualizaciones disponibles.", 2000);
	}
	else {
		var querys = JSON.parse(querysJson);
		for (var i = 0; i < querys.length; i++) {
			if (i == (querys.length - 1)) {
				dbSql.makeInDB("update VersionInformation set versionCatalogos = '" + querys[i] + "';", null, null);
			} else {
				var query = querys[i];
				if (query.indexOf("NADA_VM") == -1)
					dbSql.makeInDB(query, null, null);
			}
		}
		showMessage("Catálogos Actualizados", 2000);
	}
}

var DownloadCatalogosAutomatica = function (querys, initCatalogs = false) {
	//console.log("Se va a cerrar la capa gris por DownloadCatalogosAutomatica");
	//$('#modalLoading').modal('hide');
	if (querys.length) {
		for (var i = 0; i < querys.length; i++) {
			if (i == (querys.length - 1)) {
				dbSql.makeInDB("update VersionInformation set versionCatalogos = '" + querys[i] + "';", null, null);
				if (!initCatalogs)
					showMessage("Catálogos Actualizados", 2000);
			} else {
				if (querys[i].indexOf("NADA_VM") == -1)
					dbSql.makeInDB(querys[i], null, null);
			}
		}
	} else {
		if (!initCatalogs)
			showMessage("No hay actualizaciones disponibles.", 2000);
	}

};

function showMessage(msg, time) {
	$(".div_error_message").html(msg);
	navigator.vibrate(60);
	$(".div_error").slideDown("slow");
	var tiempo = 4000;
	if (time) tiempo = time;
	setTimeout(function () {
		$(".div_error").slideUp("slow");
	}, tiempo);
}

function Ticket(id, products) {
	var date = new Date();
	this._id = "DVTicket_" + date.getUTCFullYear() + "-" + twoDigitNumber(date.getUTCMonth() + 1) + "-" + twoDigitNumber(date.getUTCDate()) + "T" + twoDigitNumber(date.getUTCHours()) + ":" + twoDigitNumber(date.getUTCMinutes()) + ":" + twoDigitNumber(date.getUTCSeconds()) + "." + date.getUTCMilliseconds() + "Z" + idTienda + "_" + device.uuid + "_" + id;
	this.documentType = "DVTicket";
	this.rStoreId = idTienda;
	this.deviceId;//TODO settings
	this.deviceTypeId;//TODO settings
	this.cashierId;//TODO session
	this.products = products;
	this.items = products.length;
	////////
	this.total = 0;//TODO
	this.commission = 0;//TODO
	this.profit = 0;//TODO
	this.cost = 0;//TODO
	for (var i = 0; i < products.length; i++) {
		this.total += products[i].totalCost;
		this.commission += products[i].commission;
		this.profit += products[i].profit;
		this.cost += products[i].salePrice;
	}
	///////
	this.paymentTypeId = null;//TODO efectivo, tarjeta y fiado

	//date.getHours()
	//date.getMinutes()
	//date.getSeconds()
	//date.getMilliseconds()
	this.localDate = date.getFullYear() + twoDigitNumber(date.getMonth() + 1) + twoDigitNumber(date.getDate()) + twoDigitNumber(date.getHours()) + twoDigitNumber(date.getMinutes()) + twoDigitNumber(date.getSeconds()) + date.getMilliseconds() + "_" + idTienda + "_" + id;
	this.utcDate = date.getUTCFullYear() + twoDigitNumber(date.getUTCMonth() + 1) + twoDigitNumber(date.getUTCDate()) + twoDigitNumber(date.getUTCHours()) + twoDigitNumber(date.getUTCMinutes()) + twoDigitNumber(date.getUTCSeconds()) + date.getUTCMilliseconds() + "_" + idTienda + "_" + id;

};
function isEmpty(obj) {
	for (var prop in obj) {
		if (obj.hasOwnProperty(prop))
			return false;
	}

	return true;
}

function getNewParamServiceThread(functionError, functionSuccess, llave) {
	if (infoService.error) {
		functionError(infoService.descripcionError);
	} else {
		var param = {
			"IdUsuario": parseInt(infoService.idUsuarioOrigen),
			"IdDisp": infoService.macAddress,
			"IdTransaction": generateIdTransaction(infoService.idUsuarioOrigen),
			"idApp": infoService.idAppMovil,
			"AppVersion": infoService.versionApp
		};
		if (llave) {
			param.Cifrado = true;
			param.IdApp = infoService.idAppMovil;
			param.MacAddress = infoService.macAddress;
			param.IdUsuarioOrigen = parseInt(infoService.idUsuarioOrigen);
			param.IdUsuario = parseInt(idTienda);
			param.IdOperacion = "2";
			param.VersionBD = "3.4";
			delete param.idApp;
			encriptarThread(JSON.stringify(param), functionSuccess, functionError, null, null, llave);
		} else {
			encriptarThread(JSON.stringify(param), functionSuccess, functionError);
		}
	}
}

function getNewParamMovilServiceThread(functionError, functionSuccess) {
	if (infoService.error) {
		functionError(infoService.descripcionError);
	} else {
		var param = {
			"IdUsuario": String(infoService.idTienda),
			"IdUsuarioOrigen": String(infoService.idUsuarioOrigen),
			"IdDisp": String(infoService.macAddress),
			"IdTransaction": String(generateIdTransaction(infoService.idUsuarioOrigen)),
			"IdApp": String(infoService.idAppMovil),
			"AppVersion": String(infoService.versionApp),
			"IdOperacion": "2",
			"VersionBD": String(versionComisiones),
			"MacAddress": String(infoService.macAddress),
			"Cifrado": true
		};
		encriptarThread(JSON.stringify(param), functionSuccess, functionError, null, null, keytransactionMovile);
	}
}

function getNewParamServiceThreadLamda(functionError, functionSuccess, llave) {
	if (infoService.error) {
		functionError(infoService.descripcionError);
	} else {
		var param = {
			"idUsuario": parseInt(infoService.idUsuarioOrigen),
			"idDisp": infoService.macAddress,
			"idTransaction": generateIdTransaction(infoService.idUsuarioOrigen),
			"idApp": infoService.idAppMovil,
			"appVersion": infoService.versionApp
		};
		if (llave) {
			param.cifrado = true;
			param.macAddress = infoService.macAddress;
			param.idUsuarioOrigen = parseInt(infoService.idUsuarioOrigen);
			param.idUsuario = parseInt(idTienda);
			param.idOperacion = "2";
			param.versionBD = "3.4";
			console.log("param", JSON.stringify(param));
			encriptarThread(JSON.stringify(param), functionSuccess, functionError, null, null, llave);
		} else {
			encriptarThread(JSON.stringify(param), functionSuccess, functionError);
		}
	}
};

function getNewParamServiceThreadLamdaVM(functionError, functionSuccess, llave) {
	if (infoService.error) {
		functionError(infoService.descripcionError);
	} else {
		var param = {
			"idUsuario": String(infoService.idTienda),
			"idDisp": infoService.macAddress,
			"idApp": infoService.idAppMovil,
			"cifrado": true,
			"appVersion": infoService.versionApp,
			"idUsuarioOrigen": String(infoService.idUsuarioOrigen)
		};
		if (llave) {
			console.log("param", JSON.stringify(param));
			encriptarThread(JSON.stringify(param), functionSuccess, functionError, null, null, llave);
		} else {
			encriptarThread(JSON.stringify(param), functionSuccess, functionError);
		}
	}
};

function TicketProduct(barcode, quantity, salePrice, buyPrice) {
	this.barcode = barcode;
	this.bulk = false;//TODO
	this.quantity = quantity;
	this.salePrice = salePrice; // precio de venta
	this.buyPrice = buyPrice;//costo por unidad del macario
	this.discount = 0;//TODO
	this.commission = 0;//TODO
	this.subtotal = salePrice * quantity;
	this.totalCost = this.subtotal - this.discount;//totalCost=cost*pieces
	this.profit = salePrice - buyPrice;//ganancia por unidad
	this.totalProfit = this.profit * quantity;//ganancia total= profit*pieces
	this.rMeasurementUnitId;//TODO
	this.offerId;//TODO
};

function twoDigitNumber(number) {
	if (number < 10) {
		return "0" + number;
	}
	return "" + number;
}


app.factory('factoryExample', function ($rootScope, $q) {

	/* Guarda las distintas tarjetas electronicas*/
	$rootScope.carte_electronic = [];

	//Bandera para saber si el dispositivo es TPV
	$rootScope.isTPV = false;
	$rootScope.userCellPhone = "0";
	$rootScope.elementsVid = [];

	//Bandera para saber si es una tableta Ghia
	$rootScope.isGhia = false;

	$rootScope.ddT = function () {
		setTimeout(function () {
			console.log("eltimeoit");
			if ($("#dynamicToggle").attr('aria-expanded') == "false") {
				$("#dynamicToggle").dropdown("toggle");
			}

			if ($("#dynamicToggle2").attr('aria-expanded') == "false") {
				$$("#dynamicToggle2").dropdown("toggle");
			}


		}, 500);
	}

	$rootScope.showVidTut = function (url) {


		$('#videot').attr("src", "");
		if ($rootScope.networkStatusConnection) {
			$rootScope.bigVidTut = $rootScope.trustAsSrc(url);
			$('#videot').attr("src", $rootScope.bigVidTut);


			$('#closeVideo').css('display', 'none');
			$('#modal-bigVid-sales').modal('show');
			$rootScope.blockBackkeyDown = true;
			setTimeout(function () {
				$('#closeVideo').css('display', 'block');

			}, 15000);
		} else {
			toast("Error de conexión", 2000);
		}
	}


	$rootScope.showVideoTutorial = function (nombreModulo) {
		$('#videot').attr("src", "");

		if ($rootScope.networkStatusConnection) {
			if (window.localStorage.getItem("ayuda" + nombreModulo) == null) {
				firebase.database().ref("configuraciones/tutoriales/" + nombreModulo + "/principal").once("value", function (snapshot) {
					if (snapshot.val() != null && snapshot.val() != undefined && snapshot.val() != "undefined") {
						var dataVideo = snapshot.val();
						console.log("entro a video");
						$rootScope.showVidTut(dataVideo.url)
						window.localStorage.setItem("ayuda" + nombreModulo, true);
						console.log("entro a hizo final");
					} else {
						$('#videot').attr("src", "");
					}
				});

			}

			firebase.database().ref("configuraciones/tutoriales/" + nombreModulo).once("value", function (snapshot) {
				if (snapshot.val() != null && snapshot.val() != undefined && snapshot.val() != "undefined") {
					var objects = snapshot.val();
					$rootScope.dataVideos = [];
					$rootScope.elementsVid = [];
					//$rootScope.data = {};
					//$rootScope.data.titulo = objects.principal.titulo;
					//$rootScope.data.url = objects.principal.url;
					//$rootScope.elementsVid.push($rootScope.data);
					if (objects.secundarios != null && objects.secundarios != undefined && objects.secundarios != "undefined") {
						if (objects.secundarios.length > 0) {
							var iterator = objects.secundarios;
							iterator.forEach(function (item) {
								$rootScope.dataInt = {}
								$rootScope.dataInt.titulo = item.titulo;
								$rootScope.dataInt.url = item.url;
								$rootScope.elementsVid.push($rootScope.dataInt);
							});
						}
					}
				}
			});
		}
	}

	/* Guarda las distintas compañias de Tiempo Aire*/
	$rootScope.catalogCompany = [];

	/*Descargar el catalogo de TA  */

	$rootScope.getCompanyAirtime = function () {
		var deferred = $q.defer();
		$rootScope.catalogCompany = [];

		if (dbSql != null) {
			var arrayColumns = ["*"];
			var condition = "";//AND age < ?
			var arrayData = [];

			var functionSuccess = function (tx, rs) {
				for (var i = 0; i < rs.rows.length; i++) {
					$rootScope.catalogCompany.push(rs.rows.item(i))
				}

				// swiperTA.progress;
				if (!$rootScope.$$phase) $rootScope.$apply();// try{$scope.$apply();}catch(err){}
				deferred.resolve("Carga de catalogo de TA exitoso");
			};

			var functionError = function (err) {
				deferred.reject(err);
			}

			dbSql.selectRows("tb_carries", arrayColumns, condition, arrayData, functionSuccess, functionError);

		}
		return deferred.promise;
	}

	/* Guarda las distintas categorias*/
	$rootScope.arrayCategory = [];

	/*Descargar el catalogo de TE  */
	$rootScope.getCatalogCategory = function () {
		var deferred = $q.defer();
		$rootScope.arrayCategory = [];
		if (dbSql != null) {
			// var arrayColumns=["id, nombre, descripcion, SUBSTR(pathImagenGranel, 15) as pathImagenGranel"];
			var arrayColumns = ["*"];
			var condition = "pathImagenGranel is not null";
			var arrayData = [];
			var functionSuccess = function (tx, rs) {
				for (var i = 0; i < rs.rows.length; i++) {
					$rootScope.arrayCategory.push(rs.rows.item(i));
				}
				if (!$rootScope.$$phase) $rootScope.$apply();
				deferred.resolve("Carga de categorias exitoso");
			}
			var functionError = function (err) {
				deferred.reject("Error al obtener categorias", err);
			}
			dbSql.selectRows("tb_subcategoria", arrayColumns, condition, arrayData, functionSuccess, functionError);
		}
		return deferred.promise;
	}

	/* Guarda lista multiproducto*/
	$rootScope.arrayMultiProducto = [];

	/*Descargar el catalogo de TE  */
	$rootScope.getListMultiProducto = function () {
		var deferred = $q.defer();
		$rootScope.arrayMultiProducto = [];
		if (dbSql != null) {
			var functionSuccess = function (tx, rs) {
				for (var i = 0; i < rs.rows.length; i++) {
					$rootScope.arrayMultiProducto.push(rs.rows.item(i));
				}
				if (!$rootScope.$$phase) $rootScope.$apply();
				console.log("Proceso Grupal Se actualizo multiproductos exitosamente");
				deferred.resolve("Se actualizo multiproductos exitosamente");
			}

			var functionError = function () {
				deferred.reject("No se pudo actualizar multiproductos");
			}
			dbSql.makeInDB("SELECT *, CAST(cantidad AS INT) || ' PACK' as nombrePaquete FROM tb_multiproducto WHERE id IN (SELECT id FROM tb_productos WHERE isMultiprod = 1) order by idProdPqt,cantidad asc", [], functionSuccess, functionError);
		}
		return deferred.promise;
	}
	//iniciar plugin ofertas en factory
	$rootScope.initPluginOffertFactory = function (tienda) {
		/**Se agrega validación para hacer el login con el plugin de Android, Falta el cambio en iOS */
		if (device.platform == "Android" || device.platform == "android") {
			//yastas
			PluginOfertas.initPlugin(tienda, "UMSPos");
		} else {
			PluginOfertas.initPlugin(tienda);
		}
	}



	return {
		service2: $rootScope.getCompanyAirtime,
		getCatalogCategory: $rootScope.getCatalogCategory,
		getListMultiProducto: $rootScope.getListMultiProducto,
		initPluginOffertFactory: $rootScope.initPluginOffertFactory
	};


});
//servicio para descargar las imagenes
app.factory('factoryDownload', ["$rootScope", 's3ImagePath', '$q', function ($rootScope, s3ImagePath, $q) {
	/**
	* Cambio en la implementacion para descarga de imagenes se realiza desde plugin puertos.
	* de forma nativa.
	*
	* @since 09/02/2018
	* @author oreyes
	*
	*/
	$rootScope.downloadImage = function (url, arrayImagen, index, prodSKU = null) {
		$.ajax({
			url: storeImages + url,
			type: 'HEAD',
			async: true,
			error: function () {
				//Validar internet del dispositivo.
				if ($rootScope.networkStatusConnection) {
					try {
						//Validar plataforma Android para enviar a plugin puertosTPV.
						if (device.platform == "Android" || device.platform == "android") {
							let urlFotosInventario = prodSKU ? "fotosInventario/" + idTienda + "_" + prodSKU + ".png" : null;
							//ToDo: Se comenta implementacion, falta implementar de otra forma
							AWSPlugin.downloadS3File(url, s3ImagePath.imagePath, storeImages, JSON.stringify(s3Config), urlFotosInventario, function (err) {
								if (!err) {
									console.log("No encontro la Imagen", "url: ", url);
								} else {
									console.log("Imagen guardada en: ", storeImages + url);
									if (arrayImagen && index && index != null) {
										arrayImagen[index] = "false";
										if (!$rootScope.$$phase) $rootScope.$apply();
									}
								}
							});
						} else {
							AWS.config.update({ accessKeyId: s3Config.accessKeyId, secretAccessKey: s3Config.secretAccessKey });
							var s3 = new AWS.S3();
							var params = { Bucket: s3ImagePath.imagePath, Key: url };
							s3.getObject(params, function (err, data) {
								if (err) {
									console.log("No encontro la Imagen", "url: ", url);

									if (prodSKU != null) {
										console.log("Buscando imagen en", "url: " + storeImages + "fotosInventario/" + idTienda + "_" + prodSKU + ".png");
										url = "fotosInventario/" + idTienda + "_" + prodSKU + ".png";
										params = { Bucket: s3ImagePath.imagePath, Key: url };
										s3.getObject(params, function (err, data) {
											if (err) {
												console.log("No encontro la Imagen", "url:" + url);
											} else {
												// Crear imagen con Base64
												var b64encoded = btoa(String.fromCharCode.apply(null, new Uint8Array(data.Body)));
												var img = new Image();
												img.src = "data:image/png;base64," + b64encoded;

												// Guardar imagen en movil
												var fileTransfer = new FileTransfer();
												fileTransfer.download(img.src, storeImages + url,
													function (entry) {
														console.log("Imagen guardada en: ", storeImages + url);
														if (arrayImagen && index != null) {
															arrayImagen[index] = "false";
															if (!$rootScope.$$phase) $rootScope.$apply();
														}
														var updateQuery = "UPDATE tb_inventario SET pathSmallBitmap='fotosInventario/" + idTienda + "_" + prodSKU + ".png' WHERE codigoBarras='" + prodSKU + "'";
														dbSql.makeInDB(updateQuery, null, function () {
															console.log("Cambio de path a fotosInventario exitoso.");
														});
													},
													function (err) {
														console.log("No se guardo imagen: " + err);
													});
											}
										});
									}

								} else {
									// Crear imagen con Base64
									var b64encoded = btoa(String.fromCharCode.apply(null, new Uint8Array(data.Body)));
									var img = new Image();
									img.src = "data:image/png;base64," + b64encoded;

									// Guardar imagen en movil
									var fileTransfer = new FileTransfer();
									fileTransfer.download(img.src, storeImages + url,
										function (entry) {
											console.log("Imagen guardada en: ", storeImages + url);
											if (arrayImagen && index && index != null) {
												arrayImagen[index] = "false";
												if (!$rootScope.$$phase) $rootScope.$apply();
											}
										},
										function (err) {
											console.log("No se guardo imagen: " + err);
										});
								}
							});
						} //fin validacion de plataforma Android
					} catch (err) {
						console.log("No se encontro la imagen:" + url);
					}
				} else {
					console.log("SIN INTERNET");
				}
			}
		});
	}

	/**
	*		BORRA IMAGEN
	*/
	$rootScope.deleteImage = function (url) {
		window.resolveLocalFileSystemURL(storeImages, function (dir) {
			dir.getFile(url, { create: false }, function (fileEntry) {
				fileEntry.remove(function (file) {
					console.log("Imagen borrada");
				}, function (error) {
					console.log("Imagen no borrada: " + error.code);
				}, function () {
					console.log("Imagen a borrar no existe");
				});
			});
		});
	}

	/**
	* Cambio en la implementacion para descarga de imagenes se realiza desde plugin puertos.
	* de forma nativa.
	*
	* @since 09/02/2018
	* @author oreyes
	*
	*/
	$rootScope.downloadImageOfertas = function (url) {
		$.ajax({
			url: storeImages + url,
			type: 'HEAD',
			async: true,
			error: function () {
				//Validar internet del dispositivo.
				if ($rootScope.networkStatusConnection) {
					try {
						//Validar plataforma Android para enviar a plugin puertosTPV.
						if (device.platform == "Android" || device.platform == "android") {
							//ToDo: Se comenta implementacion, falta implementar de otra forma
							/*PluginPuertosTPV.downloadS3File( url, s3ImagePath.spoc, storeImages,JSON.stringify(s3Config), function(err) {
								if (!err){
									console.log("No encontro la Imagen", "url: ",url);
								} else {
									console.log("Imagen guardada en: ",storeImages + url);
								}
							});*/
						} else {
							AWS.config.update({ accessKeyId: s3Config.accessKeyId, secretAccessKey: s3Config.secretAccessKey });
							var s3 = new AWS.S3();
							var params = { Bucket: s3ImagePath.spoc, Key: url };
							s3.getObject(params, function (err, data) {
								if (err) {
									console.log("No encontro la Imagen", "url: ", url);
								} else {
									// Crear imagen con Base64
									var b64encoded = btoa(String.fromCharCode.apply(null, new Uint8Array(data.Body)));
									var img = new Image();
									img.src = "data:image/png;base64," + b64encoded;

									// Guardar imagen en movil
									var fileTransfer = new FileTransfer();
									fileTransfer.download(img.src, storeImages + url,
										function (entry) {
											console.log("Imagen guardada en: ", storeImages + url);
										},
										function (err) {
											console.log("No se guardo imagen: " + err);
										});
								}
							});
						} //fin validacion de plataforma Android
					} catch (err) {
						console.log("No se encontro la imagen:" + url);
					}
				} else {
					console.log("SIN INTERNET");
				}
			}
		});
	};

	$rootScope.getOfertasImg = function (isProceso = false) {
		if (isProceso)
			var deferred = $q.defer();
		PluginOfertas.getAllPromotions(function (arrayOfertas) {
			var downloadImgOffer = function (arrayOffer) {
				$.each(arrayOffer, function (indexOfer, valueOfer) {
					$rootScope.downloadImageOfertas(valueOfer.ofertaDetallistaBean.ArchivoSmallBanner);
					$rootScope.downloadImageOfertas(valueOfer.ofertaDetallistaBean.ArchivoTPV);
				});
			};
			arrayOfertas = $.parseJSON(arrayOfertas);
			downloadImgOffer(arrayOfertas);
		});
		if (isProceso) {
			deferred.resolve("Carga de Imagenes de Ofertas ha sido exitoso");
			return deferred.promise;
		}
	};

	/**
	* Generar Objeto de un Producto
	**/
	$rootScope.setObjectProductInventory = function (items) {

		var value = {
			"id": items.id,
			// "_id": items._id,
			"precioVenta": parseFloat(items.precioVenta),
			"precioCompra": parseFloat(items.precioCompra),
			"rotation": items.rotacion,
			"nombre": items.nombre,
			"codigoBarras": items.codigoBarras,
			"numProdExistencia": 1,
			"favorito": items.favorito,
			"profit": ((items.profit) ? items.profit : (parseFloat(items.precioVenta) - parseFloat(items.precioCompra))),
			"isAgranel": (items.isAgranel == "true" || items.isAgranel == true),
			"path": storeImages + items.pathSmallBitmap,//path//doc.rsc.path
			"newProduct": items.newProduct,
			"plugAndSell": items.plugAndSell,
			"idSubcategoria": items.idSubcategoria,
			"totalExistencia": items.numProdExistencia,
			"productQuickSale": items.productQuickSale,
			"idUnidadDeMedida": items.idUnidadDeMedida
		};
		//console.log("value",value);
		return value;
	}

	/* Descargar Los productos favoritos del inventario*/
	$rootScope.productosFavoritos = [];
	$rootScope.getFavoriteProductsFromInventory = function () {
		if ($rootScope.isActiveProcesos)
			var deferred = $q.defer();
		$rootScope.arrayImageNotFund = [];
		$rootScope.productosFavoritos = [];

		if (dbSql != null) {
			var arraySlide = [];
			let cantProdFav = 8;

			var functionSuccess = function (tx, rs) {
				arraySlide.push({
					"id": -1,
					"path": "img/{{$root.proyect}}/sales/venta_rapida.svg"
				});
				arraySlide.push({
					"id": -2,
					"path": "img/{{$root.proyect}}/sales/nuevoProductoGranel.svg"
				});
				var contadorProducto = arraySlide.length;
				var sumaByImagesIndex = arraySlide.length;

				for (var i = 0; i < rs.rows.length; i++) {
					if (rs.rows.item(i).pathSmallBitmap != "" && rs.rows.item(i).pathSmallBitmap != null) {
						$rootScope.validateImages("image_" + rs.rows.item(i).id, rs.rows.item(i).pathSmallBitmap, (i + sumaByImagesIndex), "favorite");
					} else {
						$rootScope.arrayImageNotFund[(i + sumaByImagesIndex)] = "true";
					}
					if (contadorProducto == 0) {
						arraySlide = [];
						arraySlide.push($rootScope.setObjectProductInventory(rs.rows.item(i)));
						contadorProducto++;
					} else if (contadorProducto == cantProdFav) {
						arraySlide.push($rootScope.setObjectProductInventory(rs.rows.item(i)));
						$rootScope.productosFavoritos.push(arraySlide);
						contadorProducto = 0;
					} else {
						arraySlide.push($rootScope.setObjectProductInventory(rs.rows.item(i)));
						contadorProducto++;
					}
				}
				if (contadorProducto != 0)
					$rootScope.productosFavoritos.push(arraySlide);

				if (!$rootScope.$$phase) $rootScope.$apply();
				if ($rootScope.isActiveProcesos)
					deferred.resolve("Carga de favoritos ha sido exitoso");
			};

			var functionError = function () {
				if ($rootScope.isActiveProcesos)
					deferred.reject("Error al cargar favoritos: ", err);
			}

			// dbSql.makeInDB('SELECT inv.* FROM tb_inventario inv LEFT JOIN (SELECT barcode, count(*) as totalVendidos  FROM TicketShoppingCart  group by barcode) as tabSales on tabSales.barcode = inv.codigoBarras  WHERE favorito = ?  order by tabSales.totalVendidos desc',[true],functionSuccess);
			dbSql.makeInDB('SELECT inv.* FROM tb_inventario inv LEFT JOIN (SELECT idProd, count(*) as totalVendidos  FROM tb_salidas_detalle_ventas_vm  group by idProd) as tabSales on tabSales.idProd = inv.id  WHERE favorito = ? ' + $rootScope.skusQuickSale + ' order by tabSales.totalVendidos desc', [true], functionSuccess, functionError);
		}
		if ($rootScope.isActiveProcesos)
			return deferred.promise;
	}


	return {
		service4: $rootScope.downloadImage,
		service5: $rootScope.getFavoriteProductsFromInventory,
		service7: $rootScope.getOfertasImg,
		service8: $rootScope.deleteImage,
	}
}]);

/* Service para los catalogos de pago servicio */

app.factory('factoryCatalog', function ($rootScope, factoryDownload, $q) {

	$rootScope.Array_syncGranel = [];

	$rootScope.getSync_Granel = function () {
		var deferred = $q.defer();
		if (dbSql != null) {
			var arrayColumns = ["*"];
			var condition = "type = 'inventarioGranel'";
			var arrayData = [];
			var functionSuccess = function (tx, rs) {
				for (var i = 0; i < rs.rows.length; i++) {
					var object_trans = JSON.parse(rs.rows.item(i).object);
					if (JSON.parse(object_trans.cont).upc) {
						$rootScope.Array_syncGranel.push(JSON.parse(object_trans.cont).upc);
					}
				}
				console.log("Proceso Info Principal Sync Granel exitoso");
				deferred.resolve("Sync Granel exitoso");
			}
			var functionError = function (err) {
				deferred.reject("Error al Sync Granel", err);
			}
			dbSql.selectRows("Synchronization", arrayColumns, condition, arrayData, functionSuccess, functionError);
		}
		return deferred.promise;
	}




	$rootScope.arrayImageNotFundBack = [];
	$rootScope.arrayImageNotFund = [];
	$rootScope.arrayImageNotFundService = [];
	$rootScope.arrayImageNotFundOfertas = [];


	/*Validation de las imagenes*/
	$rootScope.validateImages = function (idObject, url, index, action) {
		$.ajax({
			url: storeImages + url,
			type: 'HEAD',
			error: function () {
				if (action == "favorite") {
					factoryDownload.service4(url);
					$rootScope.arrayImageNotFund[index] = "true";
					if (!$rootScope.$$phase) $rootScope.$apply();
				}
				if (action == "granel") {
					factoryDownload.service4(url, $rootScope.arrayImageNotFundBack, index);

					$rootScope.arrayImageNotFundBack[index] = "true";
					if (!$rootScope.$$phase) $rootScope.$apply();
				}
				if (action == "servicios") {
					factoryDownload.service4(url, $rootScope.arrayImageNotFundService, index);

					$rootScope.arrayImageNotFundService[index] = "true";
					if (!$rootScope.$$phase) $rootScope.$apply();
				}
				if (action == "servicios_help") {
					factoryDownload.service4(url);
				}
				if (action == "new_ofertas") {
					$rootScope.arrayImageNotFundOfertas[index] = "true";
					factoryDownload.service4(url, $rootScope.arrayImageNotFundOfertas, index);
				}
			}
		});
	}

	$rootScope.catalogService = [];

	/* Descargar el catalogo de pagos de servicio*/
	$rootScope.getCatalogService = function () {
		var deferred = $q.defer();
		/* Guarda las distintos pagos de servicio*/
		$rootScope.catalogService = [];

		if (dbSql != null) {
			var arrayColumns = ["*"];
			var condition = "";//AND age < ?
			var arrayData = [];

			var functionSuccess = function (tx, rs) {
				for (var i = 0; i < rs.rows.length; i++) {
					$rootScope.validateImages(null, "pagoServicios_appd00/" + rs.rows.item(i).urlLogo, rs.rows.item(i).id, "servicios");
					$rootScope.validateImages(null, "pagoServicios_appd00/" + rs.rows.item(i).urlAyuda, rs.rows.item(i).id, "servicios_help");
					var objService = rs.rows.item(i);
					objService.viewImg = true;
					objService.urlS3 = "https://s3.amazonaws.com/prod-images-vmtechmex.net/pagoServicios_appd00/" + rs.rows.item(i).urlLogo;
					$rootScope.catalogService.push(objService);
				}
				//console.log("$rootScope.catalogService",$rootScope.catalogService);
				// swiperTA.progress;
				if (!$rootScope.$$phase) $rootScope.$apply();// try{$scope.$apply();}catch(err){}
				deferred.resolve("Carga de catalogo de servicios exitoso");
			};

			var functionError = function (err) {
				deferred.reject("Error descargar catalogo de servicios", err);
			}

			dbSql.selectRows("tb_pagoServicios", arrayColumns, condition, arrayData, functionSuccess, functionError);

		}
		return deferred.promise;
	}


	/*Guarda los productos Favoritos*/
	$rootScope.productosBulk = [];

	/**
		 * Consulta una vista para obtener los productos favoritos existentes.
		 */
	$rootScope.getBulkProductsFromInventory = function (idCategoria) {
		console.log("getBulkProductsFromInventory");
		$rootScope.arrayImageNotFundBack = [];
		$rootScope.productosBulk = [];
		var prodExistBulk = "";
		var i = 0;
		if (dbSql != null) {

			var functionSuccess = function (tx, rs) {
				console.log("Respuesta de la consulta principal");
				if (dbSql != null) {
					for (i = 0; i < rs.rows.length; i++) {
						prodExistBulk += '"' + rs.rows.item(i).id + '",';
					}
					console.log("No es nulo la base de datos secundaria");
					var functionSuccessIntern = function (tx2, rs2) {
						console.log("Respuesta de la consulta secundaria");
						if (rs2.rows.length > 0) {
							console.log("Si existen registros en la base secundaria.");
							var objectArray = [];
							var arraySlide = [];
							var contadorProducto = 0;
							for (i = 0; i < rs.rows.length; i++) {

								if (rs.rows.item(i).pathSmallBitmap != "" && rs.rows.item(i).pathSmallBitmap != null) {
									$rootScope.validateImages("image_" + rs.rows.item(i).id, rs.rows.item(i).pathSmallBitmap, i, "granel");
								} else {
									$rootScope.arrayImageNotFundBack[i] = "true";
								}
								objectArray.push($rootScope.setObjectProductInventory(rs.rows.item(i)));
							}
							for (var i2 = 0; i2 < rs2.rows.length; i2++) {
								var objSegerencia = rs2.rows.item(i2);
								objSegerencia.sugerencia = true;
								$rootScope.validateImages("image_" + rs2.rows.item(i2).id, "productos/" + rs2.rows.item(i2).codigoBarras + ".png", rs.rows.length + i2, "granel");
								objectArray.push(objSegerencia);
							}
							for (var indexFor = 0; indexFor < objectArray.length; indexFor++) {

								if (contadorProducto == 0) {
									arraySlide = [];
									arraySlide.push(objectArray[indexFor]);
									contadorProducto++;
								} else if (contadorProducto == 8) {
									arraySlide.push(objectArray[indexFor]);
									$rootScope.productosBulk.push(arraySlide);
									contadorProducto = 0;
								} else {
									arraySlide.push(objectArray[indexFor]);
									contadorProducto++;
								}
							}
							if (contadorProducto != 0) {
								$rootScope.productosBulk.push(arraySlide);
							}
							$rootScope.$emit("rootChangeActiveSection", 'granel');

							try {
								if (!$rootScope.$$phase) $rootScope.$apply();
							}
							catch (err) {
								console.log("No se pudo actualizar la vista apply()");
							}
						} else {
							console.log("NO existen registros en la base secundaria. Se listan priductos normalmente");

							/*Normalmente*/

							var arraySlide = [];
							var contadorProducto = 0;
							for (i = 0; i < rs.rows.length; i++) {
								if (rs.rows.item(i).pathSmallBitmap != "" && rs.rows.item(i).pathSmallBitmap != null) {
									$rootScope.validateImages("image_" + rs.rows.item(i).id, rs.rows.item(i).pathSmallBitmap, i, "granel");
								} else {
									$rootScope.arrayImageNotFundBack[i] = "true";
								}
								if (contadorProducto == 0) {
									arraySlide = [];
									arraySlide.push($rootScope.setObjectProductInventory(rs.rows.item(i)));
									contadorProducto++;
								} else if (contadorProducto == 11) {
									arraySlide.push($rootScope.setObjectProductInventory(rs.rows.item(i)));
									$rootScope.productosBulk.push(arraySlide);
									contadorProducto = 0;
								} else {
									arraySlide.push($rootScope.setObjectProductInventory(rs.rows.item(i)));
									contadorProducto++;
								}
							}
							if (contadorProducto != 0) {
								$rootScope.productosBulk.push(arraySlide);
								$rootScope.$emit("rootChangeActiveSection", 'granel');
							}

							try {
								if (!$rootScope.$$phase) $rootScope.$apply();
							}
							catch (err) {
								console.log("No se pudo actualizar la vista apply()");
							}

							/*Fin Normalmente*/
						}
					};//fin functionSuccessIntern

					var functionErrorIntern = function (tx, err) {
						console.log("Error al buscar productos por granel", tx, err);
					};
					console.log("prodExistBulk", prodExistBulk, prodExistBulk.substring(0, prodExistBulk.length - 1))
					dbSql.makeInDB('SELECT * FROM tb_productos WHERE isAgranel = "1" AND id not in (' + prodExistBulk.substring(0, prodExistBulk.length - 1) + ') AND idSubcategoria = "' + idCategoria + '" ' + $rootScope.skusQuickSale, [], functionSuccessIntern, functionErrorIntern);
				} else {
					console.log("Es nula la base de datos secundaria, se empieza a listar productos normalmente");
					/*Normalmente*/

					var arraySlide = [];
					var contadorProducto = 0;
					for (i = 0; i < rs.rows.length; i++) {
						if (rs.rows.item(i).pathSmallBitmap != "" && rs.rows.item(i).pathSmallBitmap != null) {
							$rootScope.validateImages("image_" + rs.rows.item(i).id, rs.rows.item(i).pathSmallBitmap, i, "granel");
						} else {
							$rootScope.arrayImageNotFundBack[i] = "true";
						}
						if (contadorProducto == 0) {
							arraySlide = [];
							arraySlide.push($rootScope.setObjectProductInventory(rs.rows.item(i)));
							contadorProducto++;
						} else if (contadorProducto == 11) {
							arraySlide.push($rootScope.setObjectProductInventory(rs.rows.item(i)));
							$rootScope.productosBulk.push(arraySlide);
							contadorProducto = 0;
						} else {
							arraySlide.push($rootScope.setObjectProductInventory(rs.rows.item(i)));
							contadorProducto++;
						}
					}
					if (contadorProducto != 0) {
						$rootScope.productosBulk.push(arraySlide);
						$rootScope.$emit("rootChangeActiveSection", 'granel');
					}
					try {
						if (!$rootScope.$$phase) $rootScope.$apply();
					}
					catch (err) {
						console.log("No se pudo actualizar la vista apply()");
					}

					/*Fin Normalmente*/
				}
			};//FIN functionSuccess
			if (idCategoria == 99 || idCategoria == 112) {
				dbSql.makeInDB('SELECT TAB1.* FROM (SELECT inv.* FROM tb_inventario inv WHERE isAgranel = ? AND idSubcategoria in (' + idCategoria + ',10000)) TAB1 LEFT JOIN (SELECT idProd, count(*) as totalVendidos  FROM tb_salidas_detalle_ventas_vm  group by idProd) as tabSales on tabSales.idProd = TAB1.id order by tabSales.totalVendidos desc', [true], functionSuccess);
			}
			else {
				dbSql.makeInDB('SELECT TAB1.* FROM (SELECT inv.* FROM tb_inventario inv WHERE isAgranel = ? AND idSubcategoria = ?) TAB1 LEFT JOIN (SELECT idProd, count(*) as totalVendidos  FROM tb_salidas_detalle_ventas_vm  group by idProd) as tabSales on tabSales.idProd = TAB1.id order by tabSales.totalVendidos desc', [true, idCategoria], functionSuccess);
			}
		}
	} //getBulkProductsFromInventory

	return {

		service3: $rootScope.getCatalogService,
		service6: $rootScope.getBulkProductsFromInventory,
		getSyncObj_granel: $rootScope.getSync_Granel

	};
});







app.controller('default', [
	'$scope', '$location', '$rootScope', '$sce', 'factoryExample', 'factoryCatalog', 'factoryDownload', '$timeout', '$firebaseObject', 'interceptorService', 'UsuariosService', '$q', 'mapService', '$geolocation', '$recursosVM', '$Validate', 'DatecsPrinter', '$route', '$serviceGeneral',
	function ($scope, $location, $rootScope, $sce, factoryExample, factoryCatalog, factoryDownload, $timeout, $firebaseObject, interceptorService, UsuariosService, $q, mapService, $geolocation, $recursosVM, $Validate, DatecsPrinter, $route, $serviceGeneral) {


		//proyecto, para url de recursos en vista
		// $rootScope.proyect = "vm";
		$rootScope.proyect = "arcus";
		//Css por modulo
		$rootScope.cssByModule = '';
		$scope.$watch(function () {
			return ($route.current && $route.current.css) ? $route.current.css : '';
		},
			function (value) {
				$rootScope.cssByModule = value;
			});

		//Function para iniciar firebase
		$rootScope.initFirebase = function (functionCallback, idTienda) {
			try {
				if (firebase.apps.length == 0) {
					firebase.initializeApp(fireBaseConfig);
					var functionLoginAnonimo = function () {
						//Iniciar sesión como anonimo
						firebase.auth().signInAnonymously()
							.then(() => {
								console.log(".:Login firebase");
								if (functionCallback) {
									functionCallback();
								}
							})
							.catch((error) => {
								var errorCode = error.code;
								var errorMessage = error.message;
								console.log(".:Error Login firebase", errorCode, errorMessage);
								if (functionCallback) {
									functionCallback();
								}
							});
					};
					FirebasePlugin.setCrashlyticsCollectionEnabled(true, function (a) { console.log("Success Crashlytics", a) }, function (a) { console.log("Error Crashlytics", a) });
					if (idTienda) {
						//Iniciar sesión con idTienda
						var singWithStore = function (tienda) {
							var deferred = $q.defer();

							firebase.auth().signInWithEmailAndPassword(tienda + "@UMSPos.mx", "123456.")
								.then(deferred.resolve)
								.catch(deferred.reject);
							return deferred.promise;
						}
						singWithStore(idTienda).then(function (res) {
							//Firebase logueado
							console.log("Firebase logged in");
							if (functionCallback) {
								functionCallback();
							}
						}, function (err) {
							if (err.code == "auth/user-not-found") {
								//Registrar cuenta
								firebase.auth().createUserWithEmailAndPassword(idTienda + "@UMSPos.mx", "123456.")
									.then((userCredential) => {
										console.log("Firebase register");
										if (functionCallback) {
											functionCallback();
										}
									})
									.catch(functionLoginAnonimo);
							} else {
								functionLoginAnonimo();
							}
						});

					} else {
						functionLoginAnonimo();
					}
				} else if (functionCallback) {
					functionCallback();
				}
			} catch (err) {
				console.log("err", err);
				if (functionCallback) {
					functionCallback();
				}
			}
		}

		$rootScope.getBluetoothDeviceList = function () {
			console.log("Se enlistan dispositivos bluetooth...");
			bluetoothSerial.list(
				//success
				function (devices) {
					var devicesLength = devices.length;
					if (devicesLength == 0) {
						console.log("No hay dispositivos bluetooth...");
					} else {
						console.log("Se encontraron" + devicesLength + " dispositivos bluetooth...");
						for (var i = 0; i < devicesLength; i++) {
							var device = devices[i];
							//Busca impresoras compatibles
							for (var contModel = 0; contModel < printer.models.length; contModel++) {
								let model = printer.models[contModel];
								if (device.name.includes(model) && printer.available == false) {
									console.log("Se encontró impresora bluetooth...");
									printer.macAddress = device.address;
									printer.name = device.name;
									$rootScope.printTest(device.address);
									$rootScope.$apply();
									break;
								}
							}
						}
					}
				},//fail
				function () {
					console.log("Error, al enlistar dispositivos bluetooth...");
				}
			);
		}

		$rootScope.printTest = function (address) {
			DatecsPrinter.listBluetoothDevices()
				.then(function (addresses) {
					for (var cont = 0; addresses.length; cont++) {
						var device = addresses[cont];
						if (device.address == address) {
							return DatecsPrinter.connect(device);
						}
					}
				})
				.then(function (success) {
					printer.available = true;
					console.log("Impresora Disponible.");
					return DatecsPrinter.disconnect();
				})
				.catch(function (error) {
					console.error("No fue posible conectar la impresora.");
				});
		};

		$rootScope.app_height = function (porcentaje) {
			return parseInt(screen.height) * (parseInt(porcentaje) / 100);
		}

		$rootScope.isiOS = false;

		//Validaciones de Filtro de Fechas
		$rootScope.fechaSelectDateIni;
		$rootScope.fechaSelectDateFin;
		var fechaHoy = new Date();
		$rootScope.fechaLimitFin = new Date(fechaHoy.getFullYear(), fechaHoy.getMonth() + 1, 0);
		$rootScope.fechaLimitIni = fechaHoy.setMonth(fechaHoy.getMonth() - 3);

		$rootScope.validaFechasFiltro = function (ini) {
			if (ini) {
				if (typeof $rootScope.fechaSelectDateIni != "undefined" && $rootScope.fechaSelectDateIni != "") {
					var fechaInicio = $rootScope.fechaSelectDateIni.split('/');
					var startDate = new Date(fechaInicio[1] + '/' + fechaInicio[0] + '/' + fechaInicio[2]);
					if (startDate > new Date()) {
						$rootScope.fechaSelectDateIni = "";
						$scope.messageShow(" <strong>¡Ups La fecha seleccionada es mayor!</strong> ", "3000");
					}
				}
			}
			else {
				if (typeof $rootScope.fechaSelectDateFin != "undefined" && $rootScope.fechaSelectDateFin != "") {
					var fechaFinal = $rootScope.fechaSelectDateFin.split('/');
					var startDate = new Date(fechaFinal[1] + '/' + fechaFinal[0] + '/' + fechaFinal[2]);
					if (startDate > new Date()) {
						$rootScope.fechaSelectDateFin = "";
						$scope.messageShow(" <strong>¡Ups La fecha seleccionada es mayor! </strong> ", "3000");
					}
				}
			}
		}


		document.addEventListener("deviceready", onDeviceReady, false);

		/**
		* Cargar las notificaciones que se encuantran en Firebase
		* En el nodo "Tiendas/" + idstore + "/listenerNotificaciones"
		* Usa la libreria BannerCouch.js para la preparación de las notificaciones
		* @param {String} idstore idTienda
		*/
		$scope.bndListenerNotificaciones = false;
		$rootScope.notificacionesSyn = function (idstore) {
			if (localStorage.getItem("transaccionQpayEnProceso") == "true") {
				$('#crashQpay').modal('show');
				localStorage.setItem("transaccionQpayEnProceso", "false");
			}
			var ref = firebase.database().ref("Tiendas/" + idstore + "/listenerNotificaciones");
			ref.once('value', function (snapshot) {
				var notificaciones = snapshot.val();
				if (typeof notificaciones != "undefined" && notificaciones != null) {
					var arrNotificaciones = [];
					var keys = Object.keys(notificaciones);
					for (var i = 0; i < keys.length; i++) {
						if (typeof notificaciones[keys[i]].id == "undefined" || notificaciones[keys[i]].id == null) {
							//continue;
							notificaciones[keys[i]].id = keys[i];
						}
						arrNotificaciones.push(notificaciones[keys[i]]);
					}
					//arrNotificaciones.push(notificaciones);
					if (arrNotificaciones.length == 0) {
						return;
					}
					$scope.bndListenerNotificaciones = true;
					cargarNotificacionesFireBase(arrNotificaciones);
					$rootScope.notificacionesFunction();
					setTimeout(() => {
						$scope.bndListenerNotificaciones = false;
					}, 3000);
					setTimeout(function () {
						for (var i = 0; i < keys.length; i++) {
							var data = notificaciones[keys[i]];
							$rootScope.initFirebase(function () {
								firebase.database().ref("Tiendas/" + idstore + "/notificaciones/" + data.id).set(data);
								firebase.database().ref("Tiendas/" + idstore + "/listenerNotificaciones/" + data.id).remove();
							}, idstore);
						}
						//firebase.database().ref("Tiendas/"+idstore+"/listenerNotificaciones").remove();
					}, 2000);
				} else {
					$rootScope.notificacionesFunction();
				}
				$scope.ejecutaProcesoModal();
			});
		}

		/**
		* Se carga las pushnotification
		* Usa el plugin FCMPlugin
		* Genera un Token y lo guarda o lo actualiza en el nodo:
		* "Tiendas/" + idTienda + "/token/" + idUsuarioOrigen
		*/
		$rootScope.startToken = false;
		$rootScope.tokenSyn = function () {
			//Valida permiso de notificaciones android13+
			let permissions = cordova.plugins.permissions;
			permissions.hasPermission(permissions.POST_NOTIFICATIONS, function (status) {
				if (!status.hasPermission) {
					permissions.requestPermission(
						permissions.POST_NOTIFICATIONS,
						function () {
							console.log('Permiso de notificaciones otorgado');
						}, function () {
							console.log('Sin permisos.');
						});
				}
			});
			FirebasePlugin.getToken(function (token) {
				$rootScope.initFirebase(function () {
					firebase.database().ref("Tiendas/" + idTienda + "/token/" + infoService.idUsuarioOrigen).set(token);
					$rootScope.startToken = true;
				}, idTienda);
			});
		}

		/*
		*	Función para ejecutar queries por demanda con Firebase
		**/
		$rootScope.queryOnDemand = function () {
			var deferred = $q.defer();
			try {
				var fchangeAddQuery = function (snapshot) {
					var query = snapshot.val();
					if (query && query != localStorage.getItem('OldQuery')) {
						localStorage.setItem('OldQuery', query);
						var fSuccess = function (tx, rs) {
							var date = new Date();
							var fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate()) + " " + twoDigitNumber(date.getHours()) + ":" + twoDigitNumber(date.getMinutes()) + ":" + twoDigitNumber(date.getSeconds()) + "." + date.getMilliseconds();
							try {
								var resp = "";

								if (rs.rows.length > 0) {
									// for (var i = 0; i < rs.rows.length; i++) {
									//     version = rs.rows.item(i).versionCatalogos;
									// }
									resp = rs.rows;
								} else {
									var validate = query.toUpperCase();
									if (validate.search("UPDATE") > -1 || validate.search("DELETE") > -1)
										resp = "Registros afectados: " + rs.rowsAffected;
									else
										resp = "Sin registros";
								}
								var objResp = {
									"respuesta": resp,
									"fecha": fecha,
									"query": query
								}
								firebase.database().ref("respuestaQuery/" + idTienda + "/" + infoService.idUsuarioOrigen).set(objResp);
							} catch (err) {
								var objResp = {
									"respuesta": "Se ejecuto el query correctamente pero no se pudo procesar",
									"fecha": fecha,
									"query": query
								}
								firebase.database().ref("respuestaQuery/" + idTienda + "/" + infoService.idUsuarioOrigen).set(objResp);
							}
						}
						var fError = function (err) {
							var date = new Date();
							var fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate()) + " " + twoDigitNumber(date.getHours()) + ":" + twoDigitNumber(date.getMinutes()) + ":" + twoDigitNumber(date.getSeconds()) + "." + date.getMilliseconds();
							var objResp = {
								"respuesta": "Error en el Query: " + JSON.stringify(err),
								"fecha": fecha,
								"query": query
							}
							firebase.database().ref("respuestaQuery/" + idTienda + "/" + infoService.idUsuarioOrigen).set(objResp);
						}
						dbSql.makeInDB(query, [], fSuccess, fError);
					} else if (query == "") {
						localStorage.setItem('OldQuery', query);
					}
				};//fchangeAddQuery
				//Liseners
				$rootScope.createLisenersCajeros("Tiendas/" + idTienda + "/configuraciones/ejecutarSql/", fchangeAddQuery, fchangeAddQuery, function () { console.log("Listener: se elimino el nodo de query") });
				deferred.resolve("Query bajo demanda ha sido activado");
			} catch (err) {
				var date = new Date();
				var fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate()) + " " + twoDigitNumber(date.getHours()) + ":" + twoDigitNumber(date.getMinutes()) + ":" + twoDigitNumber(date.getSeconds()) + "." + date.getMilliseconds();
				var objResp = {
					"respuesta": "Ocurrio un error al crear los listeners",
					"fecha": fecha,
					"query": ""
				}
				firebase.database().ref("respuestaQuery/" + idTienda + "/" + infoService.idUsuarioOrigen).set(objResp);
				deferred.reject("Ocurrio un error al crear los listeners");
			}
			return deferred.promise;
		}

		/**
		 * 	VARIABLES GLOBALES
		 */
		$rootScope.comisionTenderoTA = 0.05;
		$rootScope.userTokenBP = null;//Usuario para realizar cobros con tarjeta BillPocket
		//Variable TPV Rojo
		$rootScope.isTPVSmartPOS = false;
		$scope.urlYoutube = "";
		$rootScope.configRedNivel = {};
		var timeTotal;
		function onDeviceReady() {
			window.open = cordova.InAppBrowser.open;

			timeTotal = new Date();

			localStorage.setItem("firstTimeRoutes", "0");

			document.addEventListener("pause", onPause, false);
			document.addEventListener("resume", onResume, false);

			/* Agrega el evento para controlar el backbutton (Android) */
			document.addEventListener("backbutton", onBackKeyDown, false);


			angular.element(document).ready(function () {
				/*Validar Conexión a internet*/
				document.addEventListener("online", onOnline, false);
				document.addEventListener("offline", onOffline, false);

				// $rootScope.networkStatusConnection = true;
				function onOnline() {
					$rootScope.$apply(function () {
						console.log("App is online now::");
						$rootScope.networkStatusConnection = false;
						$.ajax({
							url: "https://www.google.com.mx", //url test data conection
							// url:"http://www.virtualmarket.mx", //url test data conection
							async: false,
							type: "GET",
							cache: false
						})
							.done(function () {
								$rootScope.networkStatusConnection = true;
								if (!$rootScope.$$phase) $rootScope.$apply();
								//if( idTienda && $scope.checkInicialUpdate){
								//		$scope.updateAvailableCheck();
								//}
							})
							.fail(function () {
								$rootScope.networkStatusConnection = false;
								if (!$rootScope.$$phase) $rootScope.$apply();
							});
					});
				}

				onOnline();

				function onOffline() {
					$rootScope.$apply(function () {
						console.log("App is offline now::");
						$rootScope.networkStatusConnection = false;
					});
				}
			});
			//Iniciar Plugin de Escaner
			// Set your app key.
			// Scandit.License.setAppKey("r3Vmq4jpxeVQeciG/xBvsQH0p10dOB5Z3PbGaAQnTyE");
			// var settings = new Scandit.ScanSettings();
			// 	settings.setSymbologyEnabled(Scandit.Barcode.Symbology.EAN13, true);
			// 	settings.setSymbologyEnabled(Scandit.Barcode.Symbology.EAN8, true);
			// 	settings.setSymbologyEnabled(Scandit.Barcode.Symbology.CODE128, true);
			// 	settings.setSymbologyEnabled(Scandit.Barcode.Symbology.UPCA, true);
			// 	settings.setSymbologyEnabled(Scandit.Barcode.Symbology.UPCE, true);

			// settings.symbologies[Scandit.Barcode.Symbology.UPCA].extensions = ["remove_leading_zero"];

			// picker = new Scandit.BarcodePicker(settings);

			//Detener Registro hasta terminal descarga
			$rootScope.processFinish = false;
			$rootScope.processFinishUrl = "";

			$scope.configuracionesGlobales = null;
			$scope.configuracionesTienda = null;
			$scope.procesosIniciales = function () {
				console.log(".:connectServerFireBase:. procesosIniciales");

				if (!$('#modalLoading').hasClass("in")) {
					$('#modalLoading').modal("show");
				}
				$(".download_text").html("Iniciando Aplicación");

				$scope.getOnceValueFB("/configuraciones/EyPagoPos/procesosIniciales", 10000, function (resultGlobal) {
					if (typeof resultGlobal != undefined && resultGlobal != null) {
						$scope.configuracionesGlobales = resultGlobal;
						console.log("Se obtiene configuración general: ", resultGlobal, "idTienda", idTienda);
						$scope.getOnceValueFB("/Tiendas/" + idTienda + "/configuraciones/procesosIniciales", 10000, function (resultTienda) {
							console.log("Se obtiene configuración procesos iniciales por tienda: ", resultTienda);
							if (typeof resultTienda != undefined && resultTienda != null) {
								$scope.configuracionesTienda = resultTienda;
								console.log("Se obtiene configuración por tienda: " + resultTienda);
								$scope.cargaProcesosSync();
							} else {
								console.error("Objeto incorrecto en Firebase");
								$scope.cargaProcesosSync();
							}
						}, function (error) {
							console.error("Error al obtener la configuración por tienda: " + error);
							$scope.cargaProcesosSync();
						});
					} else {
						console.error("Objeto incorrecto en Firebase");
						$scope.cargaProcesosSync();
					}
				}, function (error) {
					console.error("Error al obtener la configuración general: " + error);
					$scope.cargaProcesosSync();
				});

			}

			$scope.getOnceValueFB = function (path, maxTime, fnSuccess, fnFail) {
				//VALIDA INTERNET
				if (!$rootScope.networkStatusConnection) {
					fnFail("Sin conexión a internet.");
				} else {
					var timer = setTimeout(function () {
						timer = null;
						fnFail("Sin respuesta en el tiempo esperado.");
					}, maxTime);

					firebase.database().ref(path).once("value", function (snaps) {
						if (timer) {
							clearTimeout(timer);
							fnSuccess(snaps.val());
						}
					});
				}
			}

			/**
			* @author		ngarcia
			* @param  	{Boolean} isFirstLogin
			* @version	1.0
			*
			* History
			* v1.0 Creacion de la función
				*/
			/************************************************
			*   Configura los procesos Iniciales de la app	*
			*								Tipo de Inicio									*
			*	1	-	Al iniciar por primera vez								*
			*	2	-	Al iniciar cuando ya esta logueado				*
			*	3	-	Cuanlquier tipo de inicio									*
				*************************************************/
			$scope.cargaProcesosSync = function () {
				//Bandera que indica si el app debe trabajar con servidores
				//$rootScope.offlineMode = false;
				$rootScope.configME = {
					'estatus': false,
					'estatusRecarga': false
				};
				//Declaracion de variables principales//
				$rootScope.suscripcionVigente = false;
				$rootScope.verSuscripcion = true;
				//Inicializar FB
				if (!$rootScope.fireBaseInstance)
					$rootScope.fireBaseInstance = new DBFireBase(fireBaseConfig);

				//Skus de los codigos de barra de Venta rapidas
				$rootScope.skusQuickSale = ' AND cast(codigoBarras as text)  not in ("60100","50100","80100","70000","90100","20100","30100","70100")';

				if ($rootScope.isFirstLogin)
					setTimeout(function () { toggleOptions('.selector'); }, 550);
				//MediaPad 30 10: AGS-W09
				//Bandera para las terminales Ghia
				if (infoService.alias.indexOf('GHIA') !== -1) {
					$rootScope.isGhia = true;
				}

				//Analitycs
				//startAnalitycsService(idTienda, $rootScope.isTPV);

				if (startSaveSession == null && infoService.usuarioCajero) {
					UsuariosService.setFirebase(firebase);
					UsuariosService.saveSessiones();
					startSaveSession = 1;
				}

				//Activa bandera de procesos
				$rootScope.isActiveProcesos = true;

				$scope.bloquesProcesosIniciales = {};

				//Procesos de carga informacion principal
				$scope.procesosInfoPrin = [];

				//BANDERA PARA PRUEBA SEGALMEX
				let isInicioRapido = false;
				if ($rootScope.isFirstLogin) {
					isInicioRapido = false;
				}

				//agregar MacAddress si no se encuentra
				if (!infoService.macAddress) {
					var initMacAdd = {
						function: $scope.verificaMac,
						isTPV: null,
						tipoInicio: 3,
						isNetwork: true
					}

					$scope.procesosInfoPrin.push(initMacAdd);
				}

				//Obtiene config en FB del modo offline/online
				/*var proOffline = {
					function:$rootScope.getMode,
					isTPV:null,
					tipoInicio:3,
					isNetwork:true
				}
				$scope.procesosInfoPrin.push(proOffline);*/

				//Obtiene config en FB de ME y RecargaME
				var proME = {
					function: $rootScope.activeME,
					isTPV: null,
					tipoInicio: 3,
					isNetwork: false
				}
				$scope.procesosInfoPrin.push(proME);

				var initOfertas = {
					function: $scope.inicializarOfertas,
					isTPV: null,
					tipoInicio: 3,
					isNetwork: true
				}
				if ($rootScope.ofertasFlag != "false") {
					$scope.procesosInfoPrin.push(initOfertas);
				}

				//Inicializar Saldos
				var proConsultSaldo = {
					function: $scope.inicializarSaldos,
					isTPV: null,
					tipoInicio: 3,
					isNetwork: true
				}
				$scope.procesosInfoPrin.push(proConsultSaldo);

				//Permisos Usuario
				var proPermisoUser = {
					function: interceptorService.loadingPermissions,
					isTPV: null,
					tipoInicio: 3,
					parametros: [true],
					isNetwork: false
				}
				$scope.procesosInfoPrin.push(proPermisoUser);

				//Nombre Tienda
				var proNomMacario = {
					function: $rootScope.getNombreMacario,
					isTPV: null,
					tipoInicio: 3,
					isNetwork: true
				}
				$scope.procesosInfoPrin.push(proNomMacario);

				//Tipo Suscripción
				var proSubscription = {
					function: $rootScope.getSubscription,
					isTPV: null,
					tipoInicio: 3,
					isNetwork: false
				}
				$scope.procesosInfoPrin.push(proSubscription);

				//Obtener variables generales de TPV
				var proConfigTPV = {
					function: $scope.getConfigTPVFB,
					isTPV: true,
					tipoInicio: 3,
					isNetwork: true
				}
				$scope.procesosInfoPrin.push(proConfigTPV);

				//get object syncronizacion
				var proObjSyncGranel = {
					function: factoryCatalog.getSyncObj_granel,
					isTPV: null,
					tipoInicio: 3,
					isNetwork: false
				}
				$scope.procesosInfoPrin.push(proObjSyncGranel);

				//Procesos de carga grupal
				$scope.procesosGrupales = [];

				//Autocomplete de correos y telefono
				var proAutoComplete = {
					function: $scope.updateAutocomplete,
					isTPV: null,
					tipoInicio: 3,
					isNetwork: true
				}
				$scope.procesosGrupales.push(proAutoComplete);

				//Get AWS
				var proAWS = {
					function: $rootScope.getAWS,
					isTPV: null,
					tipoInicio: 3,
					isNetwork: true
				}
				$scope.procesosGrupales.push(proAWS);

				//Actualiza Distribuidores Externos
				var proDisExt = {
					function: $rootScope.iniciarListenerFBdistribuidores,
					isTPV: null,
					tipoInicio: 3,
					isNetwork: true
				}
				$scope.procesosGrupales.push(proDisExt);

				//Carga Key Google Maps
				var proMaps = {
					function: $scope.cargarGooogleMaps,
					isTPV: null,
					tipoInicio: 3,
					isNetwork: true
				}
				$scope.procesosGrupales.push(proMaps);

				//Obtiene Comision Qpay
				var proQpay = {
					function: $scope.iniComisionQpay,
					isTPV: null,
					tipoInicio: 3,
					isNetwork: true
				}
				$scope.procesosGrupales.push(proQpay);

				//Sube comprobantes que no se pudieron subir a FB
				var proReenvioComp = {
					function: $rootScope.syncReenvioComprobante,
					isTPV: null,
					tipoInicio: 3,
					isNetwork: true
				}
				$scope.procesosGrupales.push(proReenvioComp);

				//Elimina datos antiguos de tablas concurrentes
				var proCleanBD = {
					function: $scope.cleanBD,
					isTPV: null,
					tipoInicio: 3,
					isNetwork: false
				}
				$scope.procesosGrupales.push(proCleanBD);

				//Carga catalogo multiproducto
				var proMultiproducto = {
					function: factoryExample.getListMultiProducto,
					isTPV: null,
					tipoInicio: 3,
					isNetwork: false
				}
				$scope.procesosGrupales.push(proMultiproducto);

				//Obtiene banderas para habilitar modulos
				var proModulosFlag = {
					function: $rootScope.getModulosFlag,
					isTPV: null,
					tipoInicio: 3,
					isNetwork: true
				}
				$scope.procesosGrupales.push(proModulosFlag);

				//Buscar Imagenes por dia
				var proSearchImage = {
					function: $scope.searchImagesByDate,
					isTPV: null,
					tipoInicio: 2,
					isNetwork: true
				}

				//agrega reto off line para journey
				$scope.procesosGrupales.push(proSearchImage);

				//Obtiene de Firebase la URL de YouTube
				var proGetYouTubeURL = {
					function: $scope.getYouTubeURL,
					isTPV: null,
					tipoInicio: 3,
					isNetwork: true
				}
				$scope.procesosGrupales.push(proGetYouTubeURL);

				//Obtiene catalogo de lectores
				var proGetCatalogLectores = {
					function: $scope.getCatalogLectores,
					isTPV: null,
					tipoInicio: 3
				}
				$scope.procesosGrupales.push(proGetCatalogLectores);


				//Obtiene de Firebase la configuracioin de Red y Nivel
				var proGetConfigRedNivel = {
					function: $scope.cargaConfigRedNivel,
					isTPV: null,
					tipoInicio: 3,
					isNetwork: true
				}
				$scope.procesosGrupales.push(proGetConfigRedNivel);

				//Obtiene variables globales
				var proGetVariablesGlobales = {
					function: $scope.getVariablesGlobales,
					isTPV: null,
					tipoInicio: 3,
					isNetwork: false
				}
				$scope.procesosGrupales.push(proGetVariablesGlobales);

				//Procesos de carga grupal
				$scope.procesosIndependientes = [];

				//Inicia Sincronizacion TPV AppD00
				var proSynTpvAppD00 = {
					function: $scope.downloadSalesInventory,
					isTPV: null,
					tipoInicio: 3,
					loading: "Descargando Inventario.",
					parametros: [true],
					isNetwork: false
				}
				$scope.procesosIndependientes.push(proSynTpvAppD00);

				//Descargar el catalogo de TE
				var proDowloadTE = {
					function: $scope.getCatalogTE,
					isTPV: null,
					tipoInicio: 3,
					loading: "Descargando Catalogos TE",
					isNetwork: false
				}
				$scope.procesosIndependientes.push(proDowloadTE);

				//Descargar el catalogo de TA
				var proDowloadTA = {
					function: factoryExample.service2,
					isTPV: null,
					tipoInicio: 3,
					loading: "Descargando Catalogos TA",
					isNetwork: false
				}
				$scope.procesosIndependientes.push(proDowloadTA);

				//Descargar el catalogo de Servicios
				var proDowloadService = {
					//function:factoryCatalog.service3,
					function: $rootScope.getCatalogService,
					isTPV: null,
					tipoInicio: 3,
					loading: "Descargando Catalogos P. Servicios",
					isNetwork: false
				}
				$scope.procesosIndependientes.push(proDowloadService);

				//Descargar Los productos favoritos del inventario
				var proDowloadFavorite = {
					function: factoryDownload.service5,
					isTPV: null,
					tipoInicio: 3,
					loading: "Descargando Favoritos",
					isNetwork: false
				}
				$scope.procesosIndependientes.push(proDowloadFavorite);

				//Descargar IMG de Ofertas
				var proDownloadOffer = {
					function: factoryDownload.service7,
					isTPV: null,
					tipoInicio: 3,
					parametros: [true],
					loading: "Descargando Imagenes Ofertas",
					isNetwork: false
				}
				if ($rootScope.ofertasFlag != "false") {
					$scope.procesosIndependientes.push(proDownloadOffer);
				}

				//Descargar el catalogo categoria
				var proDowloadCategory = {
					function: factoryExample.getCatalogCategory,
					isTPV: null,
					tipoInicio: 3,
					loading: "Descargando Categorias",
					isNetwork: false
				}
				$scope.procesosIndependientes.push(proDowloadCategory);

				//Descargar de catalogos por plugin
				var proDowloadCatPlugin = {
					function: $scope.iniPluginCatalogos,
					isTPV: null,
					tipoInicio: 3,
					loading: "Actualizando Catalogos",
					isNetwork: true
				}
				$scope.procesosIndependientes.push(proDowloadCatPlugin);

				//GetVersionTelepeaje la primera vez
				var telepeajePlugin = {
					function: $rootScope.getVersionTelepeaje,
					isTPV: null,
					tipoInicio: 1,
					parametros: [true],
					loading: "Actualizando Telepeaje",
					isNetwork: true
				}
				$scope.procesosIndependientes.push(telepeajePlugin);

				//getVersionPagoServicio la primera vez
				var getPagoServicio = {
					function: $rootScope.getVersionPagoServicio,
					isTPV: null,
					tipoInicio: 1,
					parametros: [true],
					loading: "Actualizando Pago de servicio",
					isNetwork: true
				}
				$scope.procesosIndependientes.push(getPagoServicio);

				//getVersionPagoServicio la primera vez
				var getConfigOrder = {
					function: $rootScope.getVersionOrderConfiguration,
					isTPV: null,
					tipoInicio: 3,
					loading: "Actualizando configuración de pedidos",
					isNetwork: true
				}
				$scope.procesosIndependientes.push(getConfigOrder);



				//Listener y Procesos finales
				$scope.procesosListener = [];

				//Verifica Moneditas
				// var proMoneditas = {
				// 	function:$scope.iniListenerMoneditas,
				// 	isTPV:null,
				// 	tipoInicio:3,
				// 	description:"Descargando moneditas",
				// 	isNetwork:true
				// }
				// $scope.procesosListener.push(proMoneditas);

				//Inicia Retos
				var proIniRetos = {
					function: $rootScope.iniciarListenerFBretos,
					isTPV: null,
					tipoInicio: 3,
					loading: "Actualizando Retos",
					parametros: [idTienda],
					isNetwork: true
				}
				if ($rootScope.retosFlag != "false") {
					$scope.procesosListener.push(proIniRetos);
				}
				//Inicia el listener a la conexion de FireBase
				var proConexionFB = {
					function: $rootScope.getListenerConnectServerFB,
					isTPV: null,
					tipoInicio: 3
					// isNetwork:true
				}
				$scope.procesosListener.push(proConexionFB);

				//Toma tiempo de duracion en cada modulo
				var proTimeModule = {
					function: $scope.startScaningTimeForModule,
					isTPV: null,
					tipoInicio: 3,
					isNetwork: true
				}
				$scope.procesosListener.push(proTimeModule);

				//Inicia listener para ejecutar querys bajo demanda
				var proExecQuery = {
					function: $rootScope.queryOnDemand,
					isTPV: null,
					tipoInicio: 3,
					isNetwork: true
				}
				$scope.procesosListener.push(proExecQuery);

				//Inicia listener clientes,abonos y promesas
				var proFiados = {
					function: $rootScope.inicializarSyncFiados,
					isTPV: null,
					tipoInicio: 3,
					loading: "Actualizando Fiados",
					isNetwork: true
				}
				if (!isInicioRapido) {
					$scope.procesosListener.push(proFiados);
				}
				//Inicia listener publcidad banner
				var proPubBanner = {
					function: $scope.iniListenerPubBanner,
					isTPV: null,
					tipoInicio: 3,
					loading: "Actualizando Banner de Publicidad",
					isNetwork: true
				}
				//$scope.procesosListener.push(proPubBanner); //Se activara hasta nuevo aviso por el momento no se ocupa en la app

				if (!$scope.initInsertCajeros) {
					$scope.initInsertCajeros = true;
					var proCajeros = {
						function: $rootScope.iniciarListenerFBCajeros,
						isTPV: null,
						tipoInicio: 3,
						loading: "Actualizando Cajeros",
						parametros: [idTienda],
						isNetwork: true
					}
					$scope.procesosListener.push(proCajeros);
				}

				//Inicia listener actualizador de versiones
				/*var proVersion = {
					function:$scope.getversionsync,
					isTPV:null,
					tipoInicio:2,
					loading:"Verificando version",
					isNetwork:true
				}
				$scope.procesosListener.push(proVersion);*/

				//Inicia Sincronizacion Qpay
				var proSynQpay = {
					function: $scope.sincQpayData,
					isTPV: null,
					tipoInicio: 2,
					loading: "Sincronizando Qpay",
					parametros: [true],
					isNetwork: true
				}
				if (!isInicioRapido) {
					$scope.procesosListener.push(proSynQpay);
				}
				//Inicia Sincronizacion de inventario
				var proSynInventario = {
					function: $scope.sincTPVInventory,
					isTPV: null,
					tipoInicio: 2,
					loading: "Sincronizando Inventario",
					parametros: [true],
					isNetwork: false
				}
				$scope.procesosListener.push(proSynInventario);

				//Inicia Sincronizacion de granel
				var proSynGranel = {
					function: $scope.Sync_granel,
					isTPV: null,
					tipoInicio: 2,
					loading: "Sincronizando Granel",
					isNetwork: false
				}
				if (!isInicioRapido) {
					$scope.procesosListener.push(proSynGranel);
				}
				//Inicia Sincronizacion de ventas
				var proSynSales = {
					function: $scope.sincTPVSale,
					isTPV: null,
					tipoInicio: 2,
					loading: "Sincronizando Ventas",
					parametros: [true],
					isNetwork: false
				}
				$scope.procesosListener.push(proSynSales);

				//Inicia Sincronizacion de transacciones
				var proSynTransaction = {
					function: $scope.syncEntryTransaction,
					isTPV: null,
					tipoInicio: 3,
					loading: "Sincronizando transacciones",
					parametros: [true, true]
				}
				$scope.procesosListener.push(proSynTransaction);


				//Carga de precios Obligados
				var proPreciosObligados = {
					function: $scope.cargarPreciosObligados,
					isTPV: null,
					tipoInicio: 3,
					isNetwork: true
				}
				$scope.procesosListener.push(proPreciosObligados);

				//Verifica Actualizacion TPV
				// var proUpdateTPV = {
				// 	function:$scope.checkMemoryTPV,
				// 	isTPV:true,
				// 	tipoInicio:2,
				// 	loading:"Checando Memoria",
				// 	isNetwork:true
				// }
				// $scope.procesosListener.push(proUpdateTPV);

				//Modales
				$scope.procesosModal = [];

				//Abre Modal Portal
				var modalPortal = {
					function: $scope.modalPortal,
					isTPV: null,
					tipoInicio: 3,
					description: "Modal Portal",
					isNetwork: true
				}
				if (!isInicioRapido) {
					$scope.procesosModal.push(modalPortal);
				}

				$rootScope.trustAsSrc = function (src) {
					newSrc = $sce.trustAsResourceUrl(src);
					return newSrc;
				}

				//Verifica Actualizacion Movil
				var proPassPeriodico = {
					function: $rootScope.verificaPassPeriodico,
					isTPV: null,
					tipoInicio: 3,
					description: "Cambio de Password Periodico",
					isNetwork: true
				}
				if (!isInicioRapido) {
					$scope.procesosModal.push(proPassPeriodico);
				}

				//Verifica Actualizacion Movil
				var proUpdateMovil = {
					function: $scope.updateAvailableCheck,
					isTPV: null,
					tipoInicio: 2,
					description: "Actualizacion App",
					parametros: [true],
					isNetwork: true
				}
				$scope.procesosModal.push(proUpdateMovil);

				//Verifica Notificaciones
				var proNotificacion = {
					function: $rootScope.notificacionesSyn,
					isTPV: null,
					tipoInicio: 3,
					description: "Notificaciones",
					parametros: [idTienda],
					isNetwork: true
				}
				$scope.procesosModal.push(proNotificacion);

				//Modal Moneditas
				var proInfoMoneditas = {
					function: $scope.iniMoneditas,
					isTPV: null,
					description: "Moneditas",
					tipoInicio: 3,
					isNetwork: true
				}
				if (!isInicioRapido) {
					$scope.procesosModal.push(proInfoMoneditas);
				}
				//Modal para actualizar información de tienda
				var proUpdateInfo = {
					function: $scope.initUpdateInfo,
					isTPV: null,
					description: "UpdateInfo",
					tipoInicio: 3,
					isNetwork: true
				}
				if (!isInicioRapido) {
					$scope.procesosModal.push(proUpdateInfo);
				}
				//Agrupa en bloques para diferentes formas de procesar
				$scope.bloquesProcesosIniciales = {
					inicial: $scope.procesosInfoPrin,//Procesos que carga informacion que se ocupa en otros procesos(Se ejecutaran todos al mismo tiempo)
					grupal: $scope.procesosGrupales,//Procesos con menor carga (Se ejecutaran todos al mismo tiempo)
					independiente: $scope.procesosIndependientes,//Procesos con mayor carga (Se ejecutaran uno por uno)
					listener: $scope.procesosListener,//Activacion de listener o procesos que se requieran ejecutar al final(Se ejecutaran uno por uno)
					modal: $scope.procesosModal//Mostrar modales una por una(Se ejecutaran cada vez que se cierre la modal)
				};
				if (!$('#modalLoading').hasClass("in")) {
					$('#modalLoading').modal("show");
				}
				$scope.switchProcesosIniciales();
			}

			$scope.switchProcesosIniciales = function () {
				if ($scope.bloquesProcesosIniciales.inicial.length > 0) {
					$scope.ejecutaProcesoGrupal($scope.bloquesProcesosIniciales.inicial);
					$scope.bloquesProcesosIniciales.inicial = [];
				}
				else if ($scope.bloquesProcesosIniciales.grupal.length > 0) {
					$scope.ejecutaProcesoGrupal($scope.bloquesProcesosIniciales.grupal);
					$scope.bloquesProcesosIniciales.grupal = [];
				}
				else if ($scope.bloquesProcesosIniciales.independiente.length > 0) {
					$scope.procesoIndividual = $scope.bloquesProcesosIniciales.independiente;
					$scope.ejecutaProcesoIndividual();
					$scope.bloquesProcesosIniciales.independiente = [];
				}
				else if ($scope.bloquesProcesosIniciales.listener.length > 0) {
					$scope.procesoIndividual = $scope.bloquesProcesosIniciales.listener;
					$scope.ejecutaProcesoIndividual();
					$scope.bloquesProcesosIniciales.listener = [];
				}
				else if ($scope.bloquesProcesosIniciales.modal.length > 0) {
					$rootScope.isActiveProcesos = false;
					$scope.procesoModal = $scope.bloquesProcesosIniciales.modal;
					$scope.ejecutaProcesoModal();
					$scope.bloquesProcesosIniciales.modal = [];
				}
				else {
					$rootScope.isActiveProcesos = false;
					$scope.deferredSync = null;
					//$( ".download_text" ).html( "Iniciando Aplicación" );
					console.log("Procesos Iniciales Ejecutados exitosamente");
					if (errorDescargaInventario) {
						//Error al procesar la descarga inicial de inventario
						$(".download_text").html("Error descargando Inventario.");
						$('#reintar_descarga_inventario_button').css('display', 'block');
						$("#icon_download").addClass("hide");
						if (!$scope.$$phase) $scope.$apply();
						//Mostrar boton de reintento
					} else {
						console.log("Se va a cerrar la capa gris por la linea 2681.");
						$('#modalLoading').modal('hide');
						if ($('#modalLoading').hasClass("in")) {
							$('#modalLoading').removeClass("in");
							$('#modalLoading').hide();
						}
						if (!$scope.$$phase) $scope.$apply();
						//Se ejecuta el proceso de permisos de ubicacion
						$scope.getLocationDay();
					}
				}
			}

			$scope.ejecutaProcesoGrupal = function (arrayProcesos) {
				$(".download_text").html("Procesando información");
				var promiseProceso = [];
				$.each(arrayProcesos, function (index, value) {
					var ejecutarProceso = false;
					if ($rootScope.isFirstLogin && value.tipoInicio == 1) {
						ejecutarProceso = true;
					}
					else if (!$rootScope.isFirstLogin && value.tipoInicio == 2) {
						ejecutarProceso = true;
					}
					if (value.tipoInicio == 3) {
						ejecutarProceso = true;
					}

					if (value.isTPV != null && ($rootScope.isTPV || $rootScope.isGhia) != value.isTPV) {
						ejecutarProceso = false
					}

					if (value.isNetwork && !$rootScope.networkStatusConnection) {
						ejecutarProceso = false
					}

					if (ejecutarProceso == true) {
						if (value.parametros) {
							var parametros = "";
							$.each(value.parametros, function (indexParam, valueParam) {
								parametros += valueParam;
								if ((indexParam + 1) != value.parametros.length)
									parametros += ",";
							});
							promiseProceso.push(eval('value.function(' + parametros + ')'));
						}
						else {
							promiseProceso.push(value.function());
						}
						console.log("Ejecutando proceso", index + 1);
					}
				});
				$q.all(promiseProceso).then(function (res) {
					console.log("Todas las promesas han sido ejecutadas");
					$scope.switchProcesosIniciales();
				}, function (err) {
					console.log("No todas las promesas pudieron ejecutarse :" + err);
					$scope.switchProcesosIniciales();
				}).catch((e) => {
					console.error("Error al realizar proceso grupal:" + err);
					$scope.switchProcesosIniciales();
				});;
			}

			$scope.ejecutaProcesoIndividual = function () {
				var promiseProceso = null;
				var ejecutarProceso = false;
				if ($scope.procesoIndividual.length > 0) {
					var arrayProceso = $scope.procesoIndividual[0];
					$scope.procesoIndividual.splice(0, 1);

					if ($rootScope.isFirstLogin && arrayProceso.tipoInicio == 1) {
						ejecutarProceso = true;
					}
					else if (!$rootScope.isFirstLogin && arrayProceso.tipoInicio == 2) {
						ejecutarProceso = true;
					}
					if (arrayProceso.tipoInicio == 3) {
						ejecutarProceso = true;
					}
					if (arrayProceso.isTPV != null && $rootScope.isTPV != arrayProceso.isTPV) {
						ejecutarProceso = false
					}

					if (arrayProceso.isNetwork && !$rootScope.networkStatusConnection) {
						ejecutarProceso = false
					}
					if (ejecutarProceso == true) {
						if (arrayProceso.loading) {
							$(".download_text").html(arrayProceso.loading);
						}
						if (arrayProceso.parametros) {
							var parametros = "";
							$.each(arrayProceso.parametros, function (index, value) {
								parametros += value;
								if ((index + 1) != arrayProceso.parametros.length)
									parametros += ",";
							});
							promiseProceso = eval('arrayProceso.function(' + parametros + ')');
						}
						else {
							promiseProceso = arrayProceso.function();
						}
						promiseProceso.then(function (res) {
							console.log("Res Proceso Individual:" + res);
							$scope.ejecutaProcesoIndividual();
						}, function (err) {
							console.log("No se pudo realizar proceso:" + err);
							$scope.ejecutaProcesoIndividual();
						}).catch((e) => {
							if (arrayProceso.loading) {
								console.error("Error al realizar proceso " + arrayProceso.loading + ":" + e);
							} else {
								console.error("Error al realizar proceso:" + e);
							}
							$scope.ejecutaProcesoIndividual();
						});
					}
					else {
						$scope.ejecutaProcesoIndividual();
					}
				}
				else {
					$scope.switchProcesosIniciales();
				}
			}

			$scope.ejecutaProcesoModal = function () {
				if ($scope.procesoModal.length > 0) {
					var arrayProceso = $scope.procesoModal[0];
					$scope.procesoModal.splice(0, 1);
					var ejecutarProceso = false;

					if ($rootScope.isFirstLogin && arrayProceso.tipoInicio == 1) {
						ejecutarProceso = true;
					}
					else if (!$rootScope.isFirstLogin && arrayProceso.tipoInicio == 2) {
						ejecutarProceso = true;
					}
					if (arrayProceso.tipoInicio == 3) {
						ejecutarProceso = true;
					}

					if (arrayProceso.isTPV != null && $rootScope.isTPV != arrayProceso.isTPV) {
						ejecutarProceso = false
					}

					if (arrayProceso.isNetwork && !$rootScope.networkStatusConnection) {
						ejecutarProceso = false
					}

					if (ejecutarProceso) {
						var funcionModal = arrayProceso.function;
						if (arrayProceso.parametros) {
							var parametros = "";
							$.each(arrayProceso.parametros, function (index, value) {
								parametros += value;
								if ((index + 1) != arrayProceso.parametros.length)
									parametros += ",";
							});
							eval('funcionModal(' + parametros + ')');
						}
						else {
							funcionModal();
						}
					} else {
						$scope.ejecutaProcesoModal();
					}
				} else {
					$scope.switchProcesosIniciales();
				}
			}

			$scope.getYouTubeURL = function () {
				var deferred = $q.defer();
				let versionGlobal = null;
				if ($scope.configuracionesGlobales && $scope.configuracionesGlobales.versionVideosYoutube) {
					versionGlobal = $scope.configuracionesGlobales.versionVideosYoutube;
				}
				$scope.getCatalogo("YouTubeURL", "/videoTutoriales/lista", versionGlobal).then(function (res) {
					$scope.urlYoutube = res;
					deferred.resolve("Url youtube exitosa");
				}, function (err) {
					console.log(err);
					deferred.reject(err);
				}).catch((e) => {
					console.log(e);
					deferred.reject(e);
				});
				return deferred.promise;
			}


			/**
			 * Función para validar versiones del catalogo de Lectores
			 */
			$scope.arrayLectores = [];
			$scope.getCatalogLectores = function () {
				var deferred = $q.defer();
				let versionGlobal = null;
				if ($scope.configuracionesGlobales && $scope.configuracionesGlobales.versionLectores) {
					versionGlobal = $scope.configuracionesGlobales.versionLectores;
				}
				$scope.getCatalogo("versionLectores", "catalogos/37/lectores", versionGlobal).then(function (res) {
					$scope.arrayLectores = res;
					deferred.resolve("Catalogos de lectores");
				}, function (err) {
					console.log(err);
					deferred.reject(err);
				}).catch((e) => {
					console.log(e);
					deferred.reject(e);
				});
				return deferred.promise;
			}
			/**
			 * Función para regresar un lector por ID
			 */
			$scope.arrayLectorByID = function (idLector) {
				if ($scope.arrayLectores) {
					let arrayFilter = $scope.arrayLectores.filter(function (item) {
						if (item.id == idLector) {
							return item;
						}
					})
					if (arrayFilter.length > 0) {
						return arrayFilter[0];
					} else {
						return {};
					}
				}
				return {};
			}

			$scope.cargaConfigRedNivel = function () {
				var deferred = $q.defer();
				let versionGlobal = "0";
				if ($scope.configuracionesGlobales && $scope.configuracionesGlobales.versionConfiguracionRedNivel) {
					versionGlobal = $scope.configuracionesGlobales.versionConfiguracionRedNivel;
				}
				if (infoService && infoService.idRed && infoService.idAppMovil, infoService.idNivel) {
					$scope.getCatalogo("ConfigRedNivel", "/comisionesRed/" + infoService.idRed + "/" + infoService.idAppMovil + "/" + infoService.idNivel, versionGlobal).then(function (res) {
						$rootScope.configRedNivel = res;
						if (!$rootScope.$$phase) $rootScope.$apply();
						deferred.resolve("Configuración de Red/Nivel correcta.");
					}, function (err) {
						console.log(err);
						deferred.reject("No se pudo obtener la configuración de Red/Nivel.");
					}).catch((e) => {
						console.log(e);
						deferred.reject("No se pudo obtener la configuración de Red/Nivel.");
					});
				} else {
					deferred.reject("No se pudo obtener la configuración de Red/Nivel.");
				}
				return deferred.promise;
			}

			//Obtener catalogo de comisiones QPay, recarga con tarjetas y transaccion de monedero en RED
			$scope.getCatalogoComisionesTransacciones = function () {
				var deferred = $q.defer();
				let comisionesTransacciones = localStorage.getItem("comisionesTransacciones");
				let versionComisionesTransacciones = parseFloat(localStorage.getItem("versionComisionesTransacciones"));
				if (comisionesTransacciones === null) {
					firebase.database().ref("catalogos/" + infoService.idAppMovil + "/comisiones").once("value", function (snaps) {
						if (snaps.exists()) {
							localStorage.setItem("comisionesTransacciones", JSON.stringify(snaps.val()));
							if ($scope.configuracionesGlobales) {
								//To Do Cambiar nodo general
								localStorage.setItem("versionComisionesTransacciones", $scope.configuracionesGlobales.versionComisiones);
							}
							deferred.resolve(snaps.val());
						} else {
							deferred.reject("No se obtuvo configuración de comisiones");
						}
					});
				} else if (versionComisionesTransacciones && $scope.configuracionesGlobales) {
					if (versionComisionesTransacciones === $scope.configuracionesGlobales.versionComisiones) {
						deferred.resolve(JSON.parse(comisionesTransacciones));
					} else {
						firebase.database().ref("catalogos/" + infoService.idAppMovil + "/comisiones").once("value", function (snaps) {
							if (snaps.exists()) {
								localStorage.setItem("comisionesTransacciones", JSON.stringify(snaps.val()));
								if ($scope.configuracionesGlobales) {
									localStorage.setItem("versionComisionesTransacciones", $scope.configuracionesGlobales.versionComisiones);
								}
								deferred.resolve(snaps.val());
							}
							else {
								deferred.reject("No se obtuvo configuración de comisiones");
							}
						});
					}
				} else if ((versionComisionesTransacciones === null || !versionComisionesTransacciones) && $scope.configuracionesGlobales) {
					localStorage.setItem("versionComisionesTransacciones", $scope.configuracionesGlobales.versionComisiones);
					deferred.resolve(JSON.parse(comisionesTransacciones));
				} else {
					deferred.resolve(JSON.parse(comisionesTransacciones));
				}
				return deferred.promise;
			}

			$scope.getCatalogo = function (nombreCatalogo, nodoFirebase, versionGlobalCatalogo) {
				var deferred = $q.defer();
				//Obtener version local
				let versionLocalCatalogo = parseFloat(localStorage.getItem("cat_ver_" + nombreCatalogo));
				let catalogoLocal = localStorage.getItem("cat_" + nombreCatalogo);
				if ((versionLocalCatalogo === null || !versionLocalCatalogo || catalogoLocal === null || !catalogoLocal) && versionGlobalCatalogo && nodoFirebase) {//No se cuenta con el catalogo localmente

					$scope.getOnceValueFB(nodoFirebase, 8000, function (result) {
						if (typeof result != undefined && result != null) {
							console.log("Se obtiene configuración por tienda: " + result);
							localStorage.setItem("cat_" + nombreCatalogo, JSON.stringify(result));
							localStorage.setItem("cat_ver_" + nombreCatalogo, versionGlobalCatalogo);
							deferred.resolve(result);
						} else {
							console.error("Objeto incorrecto en Firebase");
							deferred.reject("No se pudo obtener el catálogo.");
						}
					}, function (error) {
						console.error("Objeto incorrecto en Firebase:", error);
						deferred.reject("No se pudo obtener el catálogo.");
					});

				} else if (versionLocalCatalogo && versionGlobalCatalogo && catalogoLocal) {
					if (versionLocalCatalogo === versionGlobalCatalogo) {
						deferred.resolve(JSON.parse(catalogoLocal));
					} else {
						$scope.getOnceValueFB(nodoFirebase, 8000, function (result) {
							if (typeof result != undefined && result != null) {
								console.log("Se obtiene configuración por tienda: " + result);
								localStorage.setItem("cat_" + nombreCatalogo, JSON.stringify(result));
								localStorage.setItem("cat_ver_" + nombreCatalogo, versionGlobalCatalogo);
								deferred.resolve(result);
							} else {
								console.error("Objeto incorrecto en Firebase");
								deferred.reject("No se pudo obtener el catálogo.");
							}
						}, function (error) {
							console.error("Objeto incorrecto en Firebase:", error);
							deferred.reject("No se pudo obtener el catálogo.");
						});
					}
				} else if (catalogoLocal) {
					deferred.resolve(JSON.parse(catalogoLocal));
				} else {
					deferred.reject("No se pudo obtener el catálogo.");
				}
				return deferred.promise;
			}

			$scope.getVariablesGlobales = function () {
				var deferred = $q.defer();
				let localComisionTenderoTA = parseFloat(localStorage.getItem("comisionTenderoTA"));
				if ((localComisionTenderoTA === null || !localComisionTenderoTA) && $scope.configuracionesGlobales) {
					localStorage.setItem("comisionTenderoTA", $scope.configuracionesGlobales.comisionTenderoTA);
					$rootScope.comisionTenderoTA = $scope.configuracionesGlobales.comisionTenderoTA;
				} else if ($scope.configuracionesGlobales && localComisionTenderoTA) {
					if (localComisionTenderoTA === $scope.configuracionesGlobales.comisionTenderoTA) {
						$rootScope.comisionTenderoTA = localComisionTenderoTA;
					} else {
						localStorage.setItem("comisionTenderoTA", $scope.configuracionesGlobales.comisionTenderoTA);
						$rootScope.comisionTenderoTA = $scope.configuracionesGlobales.comisionTenderoTA;
					}
				} else if (localComisionTenderoTA) {
					$rootScope.comisionTenderoTA = localComisionTenderoTA;
				}
				let localUserTokenBP = localStorage.getItem("userTokenBP");
				if (localUserTokenBP === null && $scope.configuracionesTienda) {
					if ($scope.configuracionesTienda.userTokenBP) {
						$rootScope.userTokenBP = $scope.configuracionesTienda.userTokenBP;
						localStorage.setItem("userTokenBP", $scope.configuracionesTienda.userTokenBP);
					}
				} else {
					$rootScope.userTokenBP = localUserTokenBP;
				}
				deferred.resolve("Carga de variables globales exitosa.");

				return deferred.promise;
			}

			$scope.iniPluginCatalogos = function () {
				var deferred = $q.defer();
				var successVersionInit = function (tx, rs) {
					var version = "";
					for (var i = 0; i < rs.rows.length; i++) {
						version = rs.rows.item(i).versionCatalogos;
					}
					if (inicioCatalogos == 1) {
						$scope.downloadCatalogs(0, true);
						inicioCatalogos = 2;
						deferred.resolve("Actualización de catalogos exitosa");
					}
					else {
						deferred.reject("Ya se han actualizado los catalogos");
					}
				};
				if (inicioCatalogos == 0) {
					dbSql.makeInDB('select versionCatalogos from VersionInformation;', null, successVersionInit);
					inicioCatalogos = 1;
				}
				else {
					deferred.reject("Ya se han actualizado los catalogos");
				}
				return deferred.promise;
			}

			$scope.inicializarOfertas = function () {
				var deferred = $q.defer();
				startInitPluginOffert = true;
				factoryExample.initPluginOffertFactory(idTienda);
				console.log("Proceso Info Principal Plugin initPluginOffertFactory ejecutado");
				deferred.resolve("Plugin initPluginOffertFactory ejecutado");
				return deferred.promise;
			}

			$scope.inicializarSaldos = function () {
				var deferred = $q.defer();
				functionSuccess = function (BE, CO, BAT) {
					$rootScope.saldoBE = BE;
					$rootScope.saldoCO = CO;
					console.log("Proceso Info Principal iniciar saldos exitoso");
					deferred.resolve("Bolsas inicializadas");
				}
				functionError = function () {
					console.log("Proceso Info Principal iniciar saldos error");
					deferred.reject("No se pudo incializar Bolsa");
				}

				$scope.getSaldosService(functionSuccess, functionError);
				return deferred.promise;
			}

			$scope.iniComisionQpay = function () {
				var deferred = $q.defer();
				/********************************************************
				* Se obtienen comisiones
				*********************************************************
				* Se relaiza consulta para obtener las comisiones de qpay
				* a firebase
				********************************************************/
				$rootScope.getQpayCommission().then(function (res) {
					console.log('comisiones cargadas');
					$rootScope.comisionesDeVentas = res.comisiones;
					$rootScope.proveedorDeVentas = res.proveedor;
					$rootScope.versionComisiones = res.versionComisiones;
					console.log("Proceso Grupal Se obtuvo correctamente las comisiones Qpay");
					deferred.resolve("Se obtuvo correctamente las comisiones Qpay");
				}, function (err) {
					console.log('comisiones no cargadas problemas con el internet ');
					$rootScope.comisionesDeVentas = [];
					deferred.reject("No se pudieron cargar las comisiones Qpay");
				});

				return deferred.promise;
			}

			$scope.verificaMac = function () {
				var deferred = $q.defer();
				var successGetMacAddress = function () {
					deferred.resolve("La MacAddress ha sido agregada");
				}
				$rootScope.getMacAddress(true, successGetMacAddress);

				return deferred.promise;
			}

			$scope.cargarPreciosObligados = function () {
				var deferred = $q.defer();

				var param = {
					userMovil: parseInt(infoService.idTienda),
					idDisp: infoService.macAddress,
					idUsuarioOrigen: parseInt(infoService.idUsuarioOrigen),
					cont: "precios",
					type: "POB",
					cifrado: true
				};

				encriptarThread(JSON.stringify(param), function (transaccion) {
					var solicitud = {
						request: {
							transaccion: transaccion,
							"@xmlns": "http://xml.netbeans.org/schema/EntryPreciosObligados"
						}
					};

					servicioGeneralEntryPoint(urlPreciosObligados, JSON.stringify(solicitud), function (data) {
						var respuesta = data.response;
						if (!respuesta.error) {

							desencriptarThread(respuesta.msg, function (msg) {
								msg = JSON.parse(msg);
								var precios = [];
								if (Array.isArray(msg.catalogo.precios))
									precios = msg.catalogo.precios;
								else
									precios = new Array(msg.catalogo.precios);

								if (precios.length > 0) {
									var promises = [];
									for (var i = 0; i < precios.length; i++) {
										(function (cont) {
											console.log("precios", precios[i]);
											var promisePO = $scope.actualizaPreciosObligados(precios[i].monto, precios[i].monto, precios[i].prod_id);
											promises.push(promisePO);
										})(i);
									}
									Promise.all(promises).then(() => {
										console.log("Proceso Info Principal Carga de precios obligados exitoso");
										deferred.resolve("Carga de precios obligados exitoso");
									}).catch((e) => {
										deferred.resolve("Error al cargar los precios obligados.");
									});
								} else {
									console.log("Proceso Info Principal Carga de precios obligados exitoso");
									deferred.resolve("Carga de precios obligados exitoso");
								}
							}, null, null, null, keytransaction);
						} else {
							deferred.resolve("Error al llamar servicio de precios obligados");
						}

					}, function () {
						deferred.resolve("Error al intentar llamar servicio de precios obligados");
					}, 15000);

				}, null, null, null, keytransaction);
				return deferred.promise;
			}

			$scope.actualizaPreciosObligados = function (precioCompra, precioVenta, prodId) {
				var deferred = $q.defer();
				let prodEdit = {
					"id": String(prodId),
					"precioVenta": precioVenta,
					"forzarPrecio": true
				};
				let arrayCondition = ["id = ?"];
				let arrayDataCondition = [String(prodId)];
				dbSql.updateRows("tb_inventario", prodEdit, arrayCondition, arrayDataCondition,
					function () {
						console.log("Update Precio Obligado Exitoso");

						dbSql.makeInDB(
							"UPDATE tb_productos SET forzarPrecio=1 AND precioVenta=" + precioVenta + " WHERE id=" + String(prodId),
							[],
							function (tx2, rs2) {
								console.log("Update Precio Obligado Exitoso");
								deferred.resolve("Precios obligados actualizados correctamente");
							},
							function (err) {
								console.log("Error al actualizar producto en Precio Obligado " + err);
								deferred.reject("Error al actualizar producto en Precio Obligado " + err);
							}
						);
					},
					function () {
						deferred.reject("Error al actualizar inventario en Precio Obligado");
					}
				);
				return deferred.promise;
			}

			$scope.checkMemoryTPV = function () {
				var deferred = $q.defer();
				if ($rootScope.isTPV) {
					console.log("proceso individual checkMemoryTPV");
					cordova.exec(function (result) {
						if (result > 180000) {
							deferred.resolve("Checado de memoria exitosa");
						} else {
							var objectSendEmail = {};
							objectSendEmail.claveFormato = "MemoriaErrorVM";
							objectSendEmail.fechaEnvio = getTimeStamp();
							objectSendEmail.idTienda = idTienda;
							objectSendEmail.info = "{\"tienda\":\"" + idTienda + "\"}";
							objectSendEmail.modulo = "Error Memoria";
							objectSendEmail.movilId = infoService.idUsuarioOrigen;
							objectSendEmail.referencia = "msanabria@virtualmarket.mx";
							objectSendEmail.status = 1;
							objectSendEmail.tipoEnvio = 1;

							var newKey = firebase.database().ref("envioMensajeria").push().key;
							firebase.database().ref("envioMensajeria/" + newKey).set(objectSendEmail);

							toast("Error En la actualizacion de servicios ", 5000);
						}
						console.log("Free Disk Space: " + result);
						deferred.resolve("Checado de memoria exitosa");
					}, function (error) {

						var objectSendEmail = {};
						objectSendEmail.claveFormato = "MemoriaErrorVM";
						objectSendEmail.fechaEnvio = getTimeStamp();
						objectSendEmail.idTienda = idTienda;
						objectSendEmail.info = "{\"tienda\":\"" + idTienda + "\"}";
						objectSendEmail.modulo = "Error Memoria";
						objectSendEmail.movilId = infoService.idUsuarioOrigen;
						objectSendEmail.referencia = "msanabria@virtualmarket.mx";
						objectSendEmail.status = 1;
						objectSendEmail.tipoEnvio = 1;

						var newKey = firebase.database().ref("envioMensajeria").push().key;
						firebase.database().ref("envioMensajeria/" + newKey).set(objectSendEmail);
						toast("Error En la actualizacion de servicios ", 5000);
						deferred.reject("Error de memoria", error);
					}, "File", "getFreeDiskSpace", []);
				}
				else {
					deferred.reject("checkMemoryTPV No es TPV");
				}
				return deferred.promise;
			}

			//Actualizar hora de Moneditas
			$scope.grupoMonedas = "";
			$scope.maxOtro = "";

			$scope.iniMoneditas = function () {
				if ($rootScope.networkStatusConnection) {
					firebase.database().ref("Tiendas/" + idTienda + "/configuraciones/moneditas").once("value", function (snapshot) {
						if (typeof snapshot.val() != undefined && snapshot.val() != null) {
							var monedas = snapshot.val();
							console.log("monedas monedas", monedas);
							var inicioMonedas = new Date(monedas.fechaInicio);
							var today = new Date();

							if (monedas.cobrar && today >= inicioMonedas && today.getHours() >= monedas.horaInicio) {
								$scope.grupoMonedas = monedas.grupo;
								firebase.database().ref("montosMoneditas/" + monedas.grupo).once("value", function (snapshot2) {
									$scope.grupo = snapshot2.val();
									$scope.maxOtro = $scope.grupo.limiteOtro;
									if (!$scope.$$phase) $scope.$apply();
									if ($scope.grupo.montos != null) {
										$("#modal-moneditas-monto").modal('show');
									} else {
										$("#modal-moneditas-libre").modal('show');
									}
								});

							}
							console.log("monedas ", snapshot.val());
						}
					});
				}
				$scope.ejecutaProcesoModal();
			}

			$scope.initUpdateInfo = function () {
				if ($rootScope.networkStatusConnection && $scope.configuracionesTienda && $scope.configuracionesTienda.updateInfoTienda) {
					console.log("Funcionalidad UpdateInfo activa.");
					if ($rootScope.respuestasPantallas && $rootScope.respuestasPantallas.fechaLimite && $rootScope.respuestasPantallas.statusModal) {
						console.log("Nodo de perfiles existente.");
					} else {
						console.log("No se pudo obtener la información necesaria del nodo de perfiles para validar la actualización de información.");
					}
				} else {
					console.log("Funcionalidad UpdateInfo desactivada.");
				}
				$scope.ejecutaProcesoModal();
			}

			$scope.showOtraCantidad = function () {
				$("#montos-container").css('display', 'none');
				$("#otro-container").css('display', 'block');
			}

			$scope.pagoOtro = function () {
				var monto = parseFloat($('#cantOtro').val());
				if (monto > $scope.maxOtro) {
					$scope.messageShow("solo puedes donar $" + $scope.maxOtro + " pesos");
				} else {
					$scope.pagoMoneda(monto);
				}
			}

			$scope.pagoMoneda = function (monto) {
				var pagoRuaList = {};
				var pagoRua = {};
				var pagoRuaElement = {};
				var fecha = new Date();
				pagoRuaElement.fecha = $scope.getFormatDate(fecha);
				pagoRuaElement.monto = monto.toFixed(2);
				pagoRuaElement.grupo = $scope.grupoMonedas;
				var pagoRuaArr = [];
				pagoRuaArr.push(pagoRuaElement);
				pagoRua.pagoRUA = pagoRuaArr;

				var Transaccion = {};
				var infoTransaccionElement = {};
				var infoTransaccion = {};
				infoTransaccionElement.name = "";
				infoTransaccionElement.type = "RUA";
				infoTransaccionElement.idTipoPago = "5";
				infoTransaccionElement.idTransSwitch = generateIdTransaction(infoService.idUsuarioOrigen);
				infoTransaccion.InfoTransaccion = infoTransaccionElement;
				infoTransaccion.versionComisiones = versionComisiones + "";
				infoTransaccion.idUsuarioOrigen = idTienda;
				infoTransaccion.aliasUsuarioOrigen = device.model;
				//infoTransaccion.operacionLimiteDiario = "";
				infoTransaccion.PagoRUAList = pagoRua;
				Transaccion.Transaccion = infoTransaccion;
				console.log("transaccion ", JSON.stringify(Transaccion));

				var param = {};
				param.IdUsuario = idTienda;
				param.IdUsuarioOrigen = parseInt(infoService.idUsuarioOrigen);
				param.IdDisp = infoService.macAddress;
				param.IdTransaction = generateIdTransaction(infoService.idUsuarioOrigen);
				param.IdApp = infoService.idAppMovil;
				param.AppVersion = infoService.versionApp;
				param.IdOperacion = 2;
				param.VersionBD = String(versionComisiones);
				param.MacAddress = infoService.macAddress;
				param.Cifrado = false;

				var request = {};
				request['@xmlns'] = "http://xml.netbeans.org/schema/genericEntranceSchema";

				encriptarThread(JSON.stringify(Transaccion), function (result) {
					request.cont = result;
					encriptarThread(JSON.stringify(param), function (resultParam) {
						request.param = resultParam;
						var sendRequest = {};
						sendRequest.request = request;
						servicioPOSTMovil(JSON.stringify(sendRequest), function (objService) {
							if (objService.response.error && objService.response.error != "false") {
								failFunction("¡Error " + objService.response.idError + "! " + objService.response.msg);
								$("#modal-moneditas-monto").modal('hide');
								$("#modal-moneditas-libre").modal('hide');
							} else {
								if (monto > 0) {
									$("#modal-gracias-aportacion").modal('show');
								}
								var response = JSON.parse(objService.response.msg);
								$("#modal-moneditas-monto").modal('hide');
								$("#modal-moneditas-libre").modal('hide');
								var setCobro = firebase.database().ref("Tiendas/" + idTienda + "/configuraciones/moneditas/cobrar");
								setCobro.transaction(function (currentRank) {
									return false;
								});
							}
						}, function (msg) {
							$scope.messageShow(msg);
							$("#modal-moneditas-monto").modal('hide');
							$("#modal-moneditas-libre").modal('hide');
						}, "pago monedas");
					}, function (msg) {
						$scope.messageShow(msg);
						$("#modal-moneditas-monto").modal('hide');
						$("#modal-moneditas-libre").modal('hide');
					}, null, "", keytransactionMovile);
				}, function (msg) {
					$scope.messageShow(msg);
					$("#modal-moneditas-monto").modal('hide');
					$("#modal-moneditas-libre").modal('hide');
				}, null, "", infoService.key);
			}

			$scope.getFormatDate = function (date) {
				var month = "";
				var day = "";
				if ((date.getMonth() + 1) < 10) {
					month = "0" + (date.getMonth() + 1);
				} else {
					month = (date.getMonth() + 1);
				}

				if (date.getDate() < 10) {
					day = "0" + date.getDate();
				} else {
					day = date.getDate();
				}
				var newDate = date.getFullYear() + "-" + month + "-" + day
				return newDate;
			}

			$scope.iniListenerPubBanner = function () {
				var deferred = $q.defer();
				var refPubli = firebase.database().ref("Tiendas/" + idTienda + '/publicidad');

				var publiObjectFb = $firebaseObject(refPubli);
				var objectPubFb = [];
				$scope.obtenerPublicidadesFB;
				$scope.$watch('obtenerPublicidadesFB', function (newVal, oldVal) {
					if (newVal != null) {
						$.each(newVal, function (indexPubli, valPubli) {
							console.log(indexPubli);
							if (indexPubli != "$id" && indexPubli != "$priority") {
								console.log("publicidad", valPubli);
								if (valPubli !== null && valPubli.tipo === 1) {
									getRefCampañas(valPubli.campaniaId + "/publicidad/" + indexPubli).once("value", function (snapshot) {

										var publi = snapshot.val();
										console.log("Publicidad");
										console.log(publi);
										var now = new Date();
										valuesStart = publi.fechaInicio.split("T")[0].split("-");
										valuesEnd = publi.fechaFinal.split("T")[0].split("-");
										var startDate = new Date(valuesStart[0], (valuesStart[1] - 1), valuesStart[2]);
										var endDate = new Date(valuesEnd[0], (valuesEnd[1] - 1), valuesEnd[2]);

										console.log(startDate);
										console.log(endDate);
										console.log(now);

										if (now >= startDate) {
											if (now < endDate) {
												console.log("Descarga Imagen==");
												DocumentosCouch.guardarImagenDocumentoBanner(publi);
											}
										}
									});
								}
							}
						});

					}
				});
				publiObjectFb.$bindTo($scope, "obtenerPublicidadesFB");
				deferred.resolve("Listener Publicidad activado");
				return deferred.promise;
			}

			/**
			 * Obtiene las notificaciones pendientes por devices
			 * Usa el plugin FCMPlugin y Firebase
			 * @param {String} idstore 
			 */
			$rootScope.notificacionesFunction = function () {
				FirebasePlugin.onMessageReceived(function (data) {
					console.log("GET Notification", data);
					data = (Array.isArray(data)) ? data : [data];
					if (data.length > 0) {
						$scope.validarNotificacionesPedidos(data);
						if ($scope.bndListenerNotificaciones) {
							$scope.bndListenerNotificaciones = false;
						} else {
							cargarNotificacionesFireBase(data);
						}
						setTimeout(function () {
							$rootScope.initFirebase(function () {
								firebase.database().ref("Tiendas/" + idTienda + "/notificaciones/" + data[0].id).set(data[0]);
								firebase.database().ref("Tiendas/" + idTienda + "/listenerNotificaciones/" + data[0].id).remove();
							}, idTienda);
						}, 2000);
					}
				});
				/*FCMPlugin.onNotification(function (data) {
					data = (Array.isArray(data)) ? data : [data];
					if (data.length > 0) {
						$scope.validarNotificacionesPedidos(data);
						if($scope.bndListenerNotificaciones){
							$scope.bndListenerNotificaciones = false;
						}else{
							cargarNotificacionesFireBase(data);
						}
						setTimeout(function () {
							$rootScope.initFirebase(function(){
								firebase.database().ref("Tiendas/" + idTienda + "/notificaciones/" + data[0].id).set(data[0]);
								firebase.database().ref("Tiendas/" + idTienda + "/listenerNotificaciones/" + data[0].id).remove();
							},idTienda);
						}, 2000);
					}
				});*/
			}

			$scope.validarNotificacionesPedidos = function (notify) {
				for (var i = 0; i < notify.length; i++) {
					var notifyItem = notify[i];

					if (notifyItem.modulo == "Pedidos") {
						//Recargar listados si es necesario
						if ($rootScope.direccion == "/pedidos") {
							$rootScope.$emit("rootLoadOrder");
						} else if (notifyItem.tap && notifyItem.tap == "background") {
							$location.path("/pedidos");
							if (!$scope.$$phase) $scope.$apply();
						}
						break;
					}

				}
			}

			storeImages = cordova.file.dataDirectory;

			/*Validar numeros*/
			$rootScope.numberValidate = function (numeroValidate, isNegativo = true, isEntero = false) {
				numeroValidate = numeroValidate + "";
				var toValidate = false;

				if (isNegativo && numeroValidate < 0) {
					toValidate = true;
				}

				if (isNegativo && numeroValidate.includes("-")) {
					toValidate = true;
				}

				if (numeroValidate.includes("e") || numeroValidate.includes("E")) {
					toValidate = true;
				}

				if (numeroValidate == "") {
					toValidate = true;
				}

				if (!$.isNumeric(numeroValidate)) {
					toValidate = true;
				}

				if (isEntero && (numeroValidate != (parseInt(numeroValidate) + ""))) {
					toValidate = true;
				}
				return toValidate;
			}

			/*Validar conexion al servidor de FireBase*/
			$rootScope.getListenerConnectServerFB = function () {
				console.log(".:connectServerFireBase:. init", $rootScope.networkStatusConnection);
				var deferred = $q.defer();
				var connectedRef = firebase.database().ref(".info/connected");
				connectedRef.on("value", function (snap) {
					if (snap.val() === true) {
						$rootScope.networkStatusConnection = true;
						console.log(".:connectServerFireBase:. onLine", $rootScope.networkStatusConnection);
						if (!$rootScope.$$phase) $rootScope.$apply();
					} else {
						$rootScope.networkStatusConnection = false;
						console.log(".:connectServerFireBase:. offLine", $rootScope.networkStatusConnection);
						if (!$rootScope.$$phase) $rootScope.$apply();
					}
					deferred.resolve("Identificador de conexion FB activado");
				});
				return deferred.promise;
			}

			$rootScope.isPrinterAvailable = function () {
				if ($rootScope.isTPV) {
					return true;
				} else if (printer.available) {//Impresora Bluetooth
					return true;
				} else {
					return false;
				}
			}

			$rootScope.isCashDrawerAvailable = function () {
				if ($rootScope.isTPV) {
					return true;
				} else if (printer.available) {//Impresora Bluetooth
					return true;
				} else {
					return false;
				}
			}

			$rootScope.openCashDrawer = function () {
				if ($rootScope.isTPV) {
					//PluginPuertosTPV.abrirCajon();
				} else if (printer.available) {//Impresora Bluetooth
					DatecsPrinter.listBluetoothDevices()
						.then(function (addresses) {
							for (var cont = 0; addresses.length; cont++) {
								var device = addresses[cont];
								if (device.address == printer.macAddress) {
									return DatecsPrinter.connect(device);
								}
							}
						})
						.then(function (success) {//Abre cajón de dinero
							return DatecsPrinter.writeHex('1B700032FA');
						})
						.catch(function (error) {
							console.error("No fue posible conectar la impresora.");
						});
				}
				document.activeElement.blur();
			}

			/*Mostrar megit nsajes*/
			$scope.messageShow = function (msg, time) {
				$(".div_error_message").html(msg);
				navigator.vibrate(60);
				$(".div_error").slideDown("slow");
				var tiempo = 4000;
				if (time) tiempo = time;
				setTimeout(function () {
					$(".div_error").slideUp("slow");
				}, tiempo);
			};

			$rootScope.getQpayCommission = function () {
				console.log('entre a comisiones ');
				var deferred = $q.defer();
				if ($rootScope.networkStatusConnection) {
					var refComisiones = firebase.database().ref("catalogos/" + idAppMovil + "/comisiones/");
					refComisiones.once("value", function (snapshot) {
						var comisiones = snapshot.val();

						if ($rootScope.isTPV) {
							console.log('comisiones es tpv');
							firebase.database().ref("Tiendas/" + idTienda + "/configuraciones/tarjeta/proveedor").once("value", function (snapshot) {
								$scope.tipoPagoTDCTPV = snapshot.val();
								if ($scope.tipoPagoTDCTPV == "NP") {
									var resComisiones = {
										comisiones: comisiones.NTP[0],
										proveedor: "NTP",
										versionComisiones: comisiones.version
									};
									deferred.resolve(resComisiones);
								} else {
									var resComisiones = {
										comisiones: comisiones.AKI[0],
										proveedor: "AKI",
										versionComisiones: comisiones.version
									};
									deferred.resolve(resComisiones);
								}
							});
						} else {
							console.log('comisiones es smartphone');
							var resComisiones = {
								comisiones: comisiones.EQY[0],
								proveedor: "Qpay",
								versionComisiones: comisiones.version
							};
							console.log('comisiones resComisiones ', resComisiones);
							deferred.resolve(resComisiones);
						}
					});
					console.log('comisiones SI HAY INTERNET ');
				} else {
					console.log('comisiones NO HAY INTERNET ');
					deferred.reject('Consulta comisiones NO HAY INTERNET =( ');
				}
				return deferred.promise;
			};

			//función pra actualizar ofertas en Firebase
			$scope.validarOfertas = function () {
				if ($rootScope.descuentoOferta1 && $rootScope.descuentoOferta1.length > 0) {
					$scope.actualizarOfertas($rootScope.descuentoOferta1);
					$rootScope.descuentoOferta1 = null;
				}
				if ($rootScope.descuentoOferta2 && $rootScope.descuentoOferta2.length > 0) {
					$scope.actualizarOfertas($rootScope.descuentoOferta2);
					$rootScope.descuentoOferta2 = null;
				}
				if ($rootScope.descuentoOferta3 && $rootScope.descuentoOferta3.length > 0) {
					$scope.actualizarOfertas($rootScope.descuentoOferta3);
					$rootScope.descuentoOferta3 = null;
				}
			}

			//función descuento ofertas firebase
			$scope.actualizarOfertas = function (lista) {
				console.log("$rootScope.descuentoOferta", lista);
				for (var i = 0; i < lista.length; i++) {
					var object = lista[i];
					PluginOfertas.update(object.idPromotion, object.ofertasAsignadas, object.ofertasDisponibles, object.st);
				}
			}

			/*Cambiar versión de la sincronizacion de ventas en firebase*/
			$scope.bndChangeLocal = false;
			$scope.setVersionSyncSales = function (ventaId) {
				var ref = firebase.database().ref();
				var syncObject_ventaSin = ref.child("Tiendas/" + idTienda + '/configuraciones/versionVentas/version');
				if (ventaId) {
					$scope.bndChangeLocal = true;
					syncObject_ventaSin.set(parseInt(ventaId));
				} else {
					syncObject_ventaSin.once('value', function (snap) {
						if (snap.val() != null) {
							$scope.bndChangeLocal = true;
							syncObject_ventaSin.set(parseInt(snap.val()) + 1);
						}
					});
				}
			}

			/*Cambiar versión de la sincronizacion de Inventario en firebase*/
			$scope.setVersionSyncInventory = function (inventarioId) {
				var ref = firebase.database().ref();
				var syncObject_ventaInv = ref.child("Tiendas/" + idTienda + '/configuraciones/versionInventario/version');
				if (inventarioId) {
					$scope.bndChangeLocal = true;
					syncObject_ventaInv.set(parseInt(inventarioId));
				} else {
					syncObject_ventaInv.once('value', function (snap) {
						if (snap.val() != null) {
							$scope.bndChangeLocal = true;
							syncObject_ventaInv.set(parseInt(snap.val()) + 1);
						}
					});
				}
			}

			/*Sincronizar Ventas TPV-APPD00*/
			$scope.processingSincTPVSaleCicle = false;

			$scope.sincTPVSale = function (varbnd) {
				if ($rootScope.isActiveProcesos)
					var deferred = $q.defer();
				if ((startInitSyncedSales == false && varbnd) || (startInitSyncedSales == true && !varbnd)) {
					startInitSyncedSales = true;

					if ($rootScope.isActiveProcesos)
						deferred.resolve("Activacion de sincTPVSale exitoso");
					setTimeout(function () {
						if (!$scope.processingSincTPVSaleOnDemand) {
							$scope.processingSincTPVSaleCicle = true;
							if ($rootScope.networkStatusConnection) {
								console.log("Inicia proceso de respaldo de ventas.");
								// $scope.validarOfertas();
								if (dbSql != null) {
									var arrayColumns = ["*"];
									var condition = "type = ? AND object like ? or object like ? LIMIT 10";
									var arrayData = ['venta', '{"id":"1%', '{"id":1%'];

									var functionSuccess = function (tx, rs) {
										if (rs.rows.length > 0) {
											var ventas = [];
											for (var i = 0; i < rs.rows.length; i++) {
												ventas.push(JSON.parse(rs.rows.item(i).object));
											}

											var failFunction = function (msg) {
												if (msg)
													console.log(msg);
												$scope.processingSincTPVSaleCicle = false;
												$scope.sincTPVSale();
											};
											var functionParam = function (param) {
												var checksum = getChecksum();
												var cont = {
													"tienda": parseInt(infoService.idTienda),
													"ventas": ventas
												};

												var infoObject = {};
												infoObject.param = param;
												infoObject.checksum = checksum;
												infoObject.failFunction = failFunction;
												infoObject.ventas = ventas;
												var fSuccess = function (contEncripter, info) {
													var requestSincronice = {
														"request": {
															"param": info.param,
															"cont": contEncripter,
															"checksum": info.checksum,
															"@xmlns": "http://xml.netbeans.org/schema/entryAppD00VentasSchema"
														}
													};

													var successTransaction = function (respService) {
														var x2js = new X2JS();
														var objService = JSON.parse(x2js.xml_str2json(respService).response);
														if (objService.response.error && objService.response.error != "false") {
															$scope.processingSincTPVSaleCicle = false;
															$scope.sincTPVSale();
														} else {
															var fSuccessD = function (respMsgDese, infoD) {
																var ventas = infoD.ventas;
																var respMsg = JSON.parse(respMsgDese);
																respMsg = respMsg.ventas
																// console.log(respMsg)
																var tiendasArray = null;
																if (Array.isArray(respMsg.venta))
																	tiendasArray = respMsg.venta;
																else
																	tiendasArray = new Array(respMsg.venta);

																var versionId = null;
																for (var i = 0; i < tiendasArray.length; i++) {
																	if (tiendasArray[i].content == "OK") {
																		//alert("Se sincronizo correctamente.");
																		console.log("IGUALANDO VENTAS PARA ELIMINAR REGISTRO: ventas[i].id==tiendasArray[i].id ,", ventas[i].id, "==", tiendasArray[i].id);
																		if (ventas[i].id == tiendasArray[i].id) {
																			//Actualización de Ofertas en Firebase
																			versionId = tiendasArray[i].id;
																			//$scope.validarOfertas();
																			var condition = " object = ? AND type = ?";
																			var arraydataCond = [JSON.stringify(ventas[i]), "venta"];
																			dbSql.deleteRow("Synchronization", condition, arraydataCond);
																		} else { //Se asegura borrar el row de la tabla Synchronization
																			console.log("Buscando Id del array venta");
																			for (var a = 0; a < ventas.length; a++) {
																				if (ventas[a].id == tiendasArray[i].id) {
																					//Actualización de Ofertas en Firebase
																					versionId = tiendasArray[i].id;
																					//$scope.validarOfertas();

																					console.log("Se encontro el id, se borrara " + ventas[a]);
																					var condition2 = " object = ? AND type = ?";
																					var arraydataCond2 = [JSON.stringify(ventas[a]), "venta"];
																					dbSql.deleteRow("Synchronization", condition2, arraydataCond2);
																				}
																			}
																		}
																	} else {
																		var objOriginal = angular.copy(ventas[i]);
																		if (ventas[i].id == tiendasArray[i].id) {
																			versionId = tiendasArray[i].id;
																			if (ventas[i].intento == 3) {
																				var condition = " object = ? AND type = ?";
																				var arraydataCond = [JSON.stringify(ventas[i]), "venta"];
																				dbSql.deleteRow("Synchronization", condition, arraydataCond);
																			} else {
																				ventas[i].intento = ventas[i].intento + 1;
																				var objUpdate = {
																					object: JSON.stringify(ventas[i])
																				}
																				dbSql.updateRows("Synchronization", objUpdate, "object = ? AND type = ?", [JSON.stringify(objOriginal), 'venta'], function () { console.log('Se sincronizo bien =)'); });
																			}
																		} else {
																			for (var a = 0; a < ventas.length; a++) {
																				if (ventas[a].id == tiendasArray[i].id) {
																					versionId = tiendasArray[i].id;

																					if (ventas[a].intento == 3) {
																						console.log("Se encontro el id, se borrara " + ventas[a]);
																						var condition2 = " object = ? AND type = ?";
																						var arraydataCond2 = [JSON.stringify(ventas[a]), "venta"];
																						dbSql.deleteRow("Synchronization", condition2, arraydataCond2);
																					} else {
																						ventas[a].intento = ventas[a].intento + 1;
																						var objUpdate = {
																							object: JSON.stringify(ventas[a])
																						}
																						dbSql.updateRows("Synchronization", objUpdate, "object = ? AND type = ?", [JSON.stringify(objOriginal), 'venta'], function () { console.log('Se sincronizo bien =)'); });
																					}
																				}
																			}
																		}
																	}
																}
																/* SE OMITE PORQUE REALMENTO NO AYUDA A LA SINCRONIZACION
																$scope.setVersionSyncSales(versionId);
																*/
																$scope.saveLastDateSendSales();
																$scope.processingSincTPVSaleCicle = false;
																$scope.sincTPVSale();
															}//Fin function fSuccessD

															var infoObjectD = {};
															infoObjectD.ventas = infoObject.ventas;
															desencriptarThread(objService.response.msg, fSuccessD, info.failFunction, infoObjectD, objService.response.checksum, infoService.key);

														}//Fin else
													};

													primerServicioPOSTGeneral(urlServiceRespaldoVentas, "request=" + JSON.stringify(requestSincronice), successTransaction, info.failFunction, "sincTPVSale");
												} // if function Succes encripted

												encriptarThread(JSON.stringify(cont), fSuccess, failFunction, infoObject, checksum, infoService.key);
											}; //FIn function param

											getNewParamServiceThread(failFunction, functionParam);
										} else {//if row Length>0
											console.log(".... Sin ventas para sincronizar");

											$scope.refreshViewToFinishSyncronation();

											$scope.saveLastDateSendSales();
											$scope.processingSincTPVSaleCicle = false;
											$scope.sincTPVSale();
										}
									};
									if ($rootScope.Array_syncGranel.length > 0) {
										var conditionGranel = "";
										var arrayConditionDate = ['{"id":"1%', '{"id":1%'];
										for (var i = 0; i < $rootScope.Array_syncGranel.length; i++) {
											conditionGranel += "object like ? OR ";
											arrayConditionDate.push("%" + $rootScope.Array_syncGranel[i] + "%");
										}
										conditionGranel = conditionGranel.substring(0, conditionGranel.length - 3);
										dbSql.makeInDB("SELECT * FROM Synchronization WHERE type = 'venta' AND (object like ? or object like ?) AND timestamp NOT IN (SELECT timestamp FROM Synchronization WHERE (" + conditionGranel + ")) LIMIT 10", arrayConditionDate, functionSuccess)
									} else {
										dbSql.selectRows("Synchronization", arrayColumns, condition, arrayData, functionSuccess);
									}
								}//Fin dbSQL
								else {
									$scope.processingSincTPVSaleCicle = false;
									$scope.sincTPVSale();
								}
							}//Fin if Conexion
							else {
								$scope.processingSincTPVSaleCicle = false;
								$scope.sincTPVSale();
							}
						} else {//if !$scope.processingSincTPVSaleOnDemand
							console.error("Se esta ejecutando la sincronizacion onDemand");
							$scope.sincTPVSale();
						}
					}, 60000);
				}//Fin bandera startInitSyncedSlaes
				else {
					console.error("sincTPVSale activado previamente.");
					if ($rootScope.isActiveProcesos)
						deferred.reject("sincTPVSale activado previamente.");
				}
				if ($rootScope.isActiveProcesos)
					return deferred.promise;
			};

			/***********************************************************************
			* Funciones para guardar datos locales
			************************************************************************
			* Funcion de Qpay que se encarga de subir transacciones no subidas
			* con éxito a servidor de VM
			***********************************************************************/

			$scope.sincQpayData = function (execute) {
				if ($rootScope.isActiveProcesos)
					var deferred = $q.defer();
				if (execute) {
					var waitTime = (60 * 1000);//(4 * 60 * 1000);
					$timeout(function () {
						if ($rootScope.networkStatusConnection) {
							if (dbSql != null) {
								var arrayColumns = ["*"];
								var condition = "type = ? LIMIT 20";
								var arrayData = ['transaccionQpay'];
								dbSql.selectRows("Synchronization", arrayColumns, condition, arrayData, $scope.selectRowsSuccess);
							}
						} else {
							$scope.sincQpayData(true);
						}
					}, waitTime);
				};
				if ($rootScope.isActiveProcesos) {
					deferred.resolve("Sincronizacion Qpay Activada");
					return deferred.promise;
				}
			};

			$scope.selectRowsSuccess = function (tx, result) {
				if (result.rows.length > 0) {
					var ventaQpay = [];
					for (var i = 0; i < result.rows.length; i++) {
						ventaQpay.push(JSON.parse(result.rows.item(i).object));
					}
					$scope.ventaQpay = ventaQpay;
					$scope.ejecutarServiciosVentaQpay();
				}
			};

			$scope.ejecutarServiciosVentaQpay = function () {
				getNewParamServiceThread($scope.errorCallback, $scope.getNewParamServiceThreadSuccess, keytransactionMovile);
			};

			$scope.getNewParamServiceThreadSuccess = function (res) {
				$scope.paramQpayService = res;
				var transaccionQpay = $scope.transaccionQpay;
				var Qpay = $scope.ventaQpay
				var cont = {
					"Transaccion": {
						"InfoTransaccion": {
							"name": "",
							"type": "EQY",
							"idTipoPago": "2",
							"idTransSwitch": generateIdTransaction(infoService.idUsuarioOrigen)
						},
						"versionComisiones": versionComisiones + "",
						"ListaQPay": {
							"QPay": Qpay
						}
					}
				}
				encriptarThread(JSON.stringify(cont), $scope.encriptarThreadSuccess, $scope.errorCallback, null, null, infoService.key);
			};

			$scope.encriptarThreadSuccess = function (contenidoEncriptado) {
				var requestService = {
					"request":
					{
						"param": $scope.paramQpayService,
						"cont": contenidoEncriptado,
						"@xmlns": "http://xml.netbeans.org/schema/genericEntranceSchema"
					}
				};
				servicioPOSTMovil(JSON.stringify(requestService), $scope.servicioPOSTMovilSuccess, $scope.errorCallback, "Pago de Servicios");
			};

			$scope.servicioPOSTMovilSuccess = function (res) {
				desencriptarThread(res.response.msg, $scope.desencriptarThreadSuccess, $scope.errorCallback, null, null, infoService.key);
			};

			$scope.errorCallback = function (err) {
				//$scope.errorShow(" <strong>¡Ups!</strong> "+err);
				$scope.sincQpayData(true);
			};

			$scope.desencriptarThreadSuccess = function (res) {
				var transaccion = JSON.parse(res).ListaTransacciones;
				$scope.TransaccionQPay = transaccion;
				for (var i = 0; i < transaccion.TransaccionQPay.length; i++) {
					for (var y = 0; y < $scope.ventaQpay.length; y++) {
						if (transaccion.TransaccionQPay[i].guardada) {
							if ($scope.ventaQpay[y].NumeroTransaccion == transaccion.TransaccionQPay[i].NumeroTransaccion) {
								var condition = " object = ? AND type = ?";
								var arraydataCond = [JSON.stringify($scope.ventaQpay[y]), "transaccionQpay"];
								dbSql.deleteRow("Synchronization", condition, arraydataCond);
							}
						}
					}
				};
				$scope.sincQpayData(true);
			};

			/*Procesos autonomo de sincronizacion*/
			$scope.processingSincTPVSaleOnDemand = false;
			$scope.sendSaleProcess = function (callbackSendSaleProcess) {
				if (!$scope.processingSincTPVSaleCicle) {
					$scope.processingSincTPVSaleOnDemand = true;
					if ($rootScope.networkStatusConnection) {
						console.log("Sincronizando con TPV-Sale .........");
						if (dbSql != null) {
							// $scope.validarOfertas();
							var arrayColumns = ["*"];
							var condition = "type = ? AND object like ? or object like ? LIMIT 10";
							var arrayData = ['venta', '{"id":"1%', '{"id":1%'];

							var functionSuccess = function (tx, rs) {
								if (rs.rows.length > 0) {
									var ventas = [];
									for (var i = 0; i < rs.rows.length; i++) {
										ventas.push(JSON.parse(rs.rows.item(i).object));
									}
									// console.log("Array Ventas ",JSON.stringify(ventas),ventas);

									var failFunction = function (msg) {
										if (msg)
											console.log(msg);
										$scope.processingSincTPVSaleOnDemand = false;
									};
									var functionParam = function (param) {

										var checksum = getChecksum();
										var cont = {
											"tienda": parseInt(infoService.idTienda),
											"ventas": ventas
										};
										var infoObject = {};
										infoObject.param = param;
										infoObject.checksum = checksum;
										infoObject.failFunction = failFunction;
										infoObject.ventas = ventas;
										var fSuccess = function (contEncripter, info) {
											// console.log("Servicio cont: ",JSON.stringify(cont), cont);
											var requestSincronice = {
												"request":
												{
													"param": info.param,
													"cont": contEncripter,
													"checksum": info.checksum,
													"@xmlns": "http://xml.netbeans.org/schema/entryAppD00VentasSchema"
												}
											};

											var successTransaction = function (respService) {
												var x2js = new X2JS();
												var objService = JSON.parse(x2js.xml_str2json(respService).response);
												if (objService.response.error && objService.response.error != "false") {
													console.log("¡Error Sincronizacion Ventas " + objService.response.idError + "! " + objService.response.descripcionError);
													$scope.processingSincTPVSaleOnDemand = false;
												} else {

													var fSuccessD = function (respMsgDese, infoD) {
														var ventas = infoD.ventas;
														var respMsg = JSON.parse(respMsgDese);
														respMsg = respMsg.ventas;
														var tiendasArray = null;
														if (Array.isArray(respMsg.venta))
															tiendasArray = respMsg.venta;
														else
															tiendasArray = new Array(respMsg.venta);

														var versionId = null;
														for (var i = 0; i < tiendasArray.length; i++) {
															if (tiendasArray[i].content == "OK") {
																//alert("Se sincronizo correctamente.");
																console.log("IGUALANDO VENTAS PARA ELIMINAR REGISTRO: ventas[i].id==tiendasArray[i].id ,", ventas[i].id, "==", tiendasArray[i].id);
																if (ventas[i].id == tiendasArray[i].id) {
																	//Actualización de Ofertas en Firebase
																	versionId = tiendasArray[i].id;
																	//$scope.validarOfertas();

																	var condition = " object = ? AND type = ?";
																	var arraydataCond = [JSON.stringify(ventas[i]), "venta"];
																	dbSql.deleteRow("Synchronization", condition, arraydataCond);
																} else { //Se asegura borrar el row de la tabla Synchronization
																	console.log("Buscando Id del array venta");
																	for (var a = 0; a < ventas.length; a++) {
																		if (ventas[a].id == tiendasArray[i].id) {
																			//Actualización de Ofertas en Firebase
																			versionId = tiendasArray[i].id;
																			//$scope.validarOfertas();

																			console.log("Se encontro el id, se borrara " + ventas[a]);
																			var condition2 = " object = ? AND type = ?";
																			var arraydataCond2 = [JSON.stringify(ventas[a]), "venta"];
																			dbSql.deleteRow("Synchronization", condition2, arraydataCond2);
																		}
																	}
																}
																if (callbackSendSaleProcess != null && typeof callbackSendSaleProcess == "function") {
																	callbackSendSaleProcess();
																}

															} else {
																var objOriginal = angular.copy(ventas[i]);
																if (ventas[i].id == tiendasArray[i].id) {

																	versionId = tiendasArray[i].id;

																	if (ventas[i].intento == 3) {
																		var condition = " object = ? AND type = ?";
																		var arraydataCond = [JSON.stringify(ventas[i]), "venta"];
																		dbSql.deleteRow("Synchronization", condition, arraydataCond);
																	} else {
																		ventas[i].intento = ventas[i].intento + 1;
																		var objUpdate = {
																			object: JSON.stringify(ventas[i])
																		}

																		dbSql.updateRows("Synchronization", objUpdate, "object = ? AND type = ?", [JSON.stringify(objOriginal), 'venta'], function () { console.log('Se sincronizo bien =)'); });
																	}
																} else {
																	for (var a = 0; a < ventas.length; a++) {
																		if (ventas[a].id == tiendasArray[i].id) {
																			versionId = tiendasArray[i].id;

																			if (ventas[a].intento == 3) {
																				console.log("Se encontro el id, se borrara " + ventas[a]);
																				var condition2 = " object = ? AND type = ?";
																				var arraydataCond2 = [JSON.stringify(ventas[a]), "venta"];
																				dbSql.deleteRow("Synchronization", condition2, arraydataCond2);
																			} else {
																				ventas[a].intento = ventas[a].intento + 1;
																				var objUpdate = {
																					object: JSON.stringify(ventas[a])
																				}
																				dbSql.updateRows("Synchronization", objUpdate, "object = ? AND type = ?", [JSON.stringify(objOriginal), 'venta'], function () { console.log('Se sincronizo bien =)'); });
																			}
																		}
																	}
																}
															}
														}
														/* SE OMITE PORQUE REALMENTO NO AYUDA A LA SINCRONIZACION
														$scope.setVersionSyncSales(versionId);
														*/
														$scope.saveLastDateSendSales();
														$scope.processingSincTPVSaleOnDemand = false;
													}//Fin function fSuccessD
													var infoObjectD = {};
													infoObjectD.ventas = infoObject.ventas;
													desencriptarThread(objService.response.msg, fSuccessD, info.failFunction, infoObjectD, objService.response.checksum, infoService.key);

												}//Fin else
											};
											primerServicioPOSTGeneral(urlServiceRespaldoVentas, "request=" + JSON.stringify(requestSincronice), successTransaction, info.failFunction, "sincTPVSale");
											/**/
										} // if function Succes encripted
										encriptarThread(JSON.stringify(cont), fSuccess, failFunction, infoObject, checksum, infoService.key);
									}; //FIn function param

									getNewParamServiceThread(failFunction, functionParam);
								} else {//if row Length>0
									console.log(".... Sin ventas para sincronizar");

									if ($('#modalLoading').hasClass("in")) {
										console.log("Se va a cerrar la capa gris por 4283");
										$('#modalLoading').modal('hide');
										$scope.refreshViewToFinishSyncronation();
									}

									$scope.saveLastDateSendSales();
									$scope.processingSincTPVSaleOnDemand = false;
								}
							};
							if ($rootScope.Array_syncGranel.length > 0) {
								var conditionGranel = "";
								var arrayConditionDate = ['{"id":"1%', '{"id":1%'];
								for (var i = 0; i < $rootScope.Array_syncGranel.length; i++) {
									conditionGranel += "object like ? OR ";
									arrayConditionDate.push("%" + $rootScope.Array_syncGranel[i] + "%");
								}
								conditionGranel = conditionGranel.substring(0, conditionGranel.length - 3);
								dbSql.makeInDB("SELECT * FROM Synchronization WHERE type = 'venta' AND (object like ? or object like ?) AND timestamp NOT IN (SELECT timestamp FROM Synchronization WHERE (" + conditionGranel + ")) LIMIT 10", arrayConditionDate, functionSuccess)
							} else {
								dbSql.selectRows("Synchronization", arrayColumns, condition, arrayData, functionSuccess);
							}
						}//Fin dbSQL
						else {
							$scope.processingSincTPVSaleOnDemand = false;
						}
					}//Fin if Conexion
					else {
						$scope.processingSincTPVSaleOnDemand = false;
					}

				} else {//if !$scope.processingSincTPVSaleCicle
					console.log("Se esta ejecutando la sincronizacion por ciclo");
				}

			}


			$scope.addEntryFirebase = function (startSync = true) {

				var timeout = startSync ? 0 : 600000;

				setTimeout(function () {
					if ($rootScope.networkStatusConnection) {
						console.log("Subir entrada y salida en firebase .........");
						if (dbSql != null) {
							var arrayColumns = ["*"];
							var condition = "type != ? LIMIT 10";
							var arrayData = ['transaccion'];
							var functionSuccess = function (tx, rs) {
								if (rs.rows.length > 0) {
									// var ref = firebase.database().ref();
									for (var i = 0; i < rs.rows.length; i++) {
										var objectToSync = rs.rows.item(i);
										switch (objectToSync.type) {
											case "promesasPago": {
												var FPS = JSON.parse(rs.rows.item(0).object);
												$rootScope.subirDatos(FPS.obj, "promesasPago", FPS.id);
												break;
											}
											case "clientes": {
												var FPS = JSON.parse(rs.rows.item(0).object);
												$rootScope.subirDatos(FPS.obj, "clientes", FPS.id);
												break;
											}
											case "abonos": {
												var FPS = JSON.parse(rs.rows.item(0).object);
												$rootScope.subirDatos(FPS.obj, "abonos", FPS.id);
												break;
											}
											case "ventas": {
												var FPS = JSON.parse(rs.rows.item(0).object);
												$rootScope.subirDatos(FPS.obj, "ventas", FPS.id);
												break;
											}
											case "Delete": {
												var FPS = JSON.parse(rs.rows.item(0).object);
												$rootScope.eliminarDatos(FPS.type, FPS.id);
												break;
											}
										}
										var condition = "object = ? and type = ?";
										var arraydataCond = [objectToSync.object, objectToSync.type];

										dbSql.deleteRow("SyncEntryMoney", condition, arraydataCond);
									}

								}
							}
							dbSql.selectRows("SyncEntryMoney", arrayColumns, condition, arrayData, functionSuccess);
						}
					}
					$scope.addEntryFirebase(false);
				}, timeout);

			}

			//Sinc transacciones de ventas para corte de caja
			$rootScope.startSyncTrans = false;
			$scope.syncEntryTransaction = function (startSync = true, isPromise = false) {

				if (isPromise) {
					var deferred = $q.defer();
				}

				var timeout = startSync ? 0 : 240000;

				setTimeout(function () {
					if ($rootScope.networkStatusConnection) {
						console.log("Subir entrada y salida en firebase .........");
						if (!$rootScope.startSyncTrans) {
							if (dbSql != null) {
								$rootScope.startSyncTrans = true;
								var arrayColumns = ["*"];
								var condition = "type = ? LIMIT 10";
								var arrayData = ['transaccion'];
								var functionSuccess = function (tx, rs) {
									if (rs.rows.length > 0) {
										for (var i = 0; i < rs.rows.length; i++) {
											var objectToSync = rs.rows.item(i);
											var file = (JSON.parse(objectToSync.object));
											$scope.saveTransaccionBySync(file, objectToSync);
										}
										$rootScope.startSyncTrans = false;
									} else {
										$rootScope.startSyncTrans = false;
									}
								}
								dbSql.selectRows("SyncEntryMoney", arrayColumns, condition, arrayData, functionSuccess);
							}
						}
					}
					$scope.syncEntryTransaction(false);
				}, timeout);
				if (isPromise) {
					deferred.resolve("Sync transacciones inicializada");
					return deferred.promise;
				}
			}

			$scope.Sync_granel = function () {
				$scope.granel_sync = [];
				if ($rootScope.isActiveProcesos)
					var deferred = $q.defer();
				setTimeout(function () {
					if ($rootScope.networkStatusConnection) {
						if (dbSql != null) {
							var arrayColumns = ["*"];
							var condition = "type = ?";
							var arrayData = ['inventarioGranel'];
							var functionSuccess = function (tx, rs) {
								if (rs.rows.length > 0) {
									$scope.sincTpvAppD00ProducGranetByProducGranet(rs.rows);
								} else {
									$scope.Sync_granel();
								}
							}
							dbSql.selectRows("Synchronization", arrayColumns, condition, arrayData, functionSuccess);
						} else {
							$scope.Sync_granel();
						}
					} else {
						$scope.Sync_granel();
					}
					// },(1 * 30 * 1000));
				}, (5 * 60 * 1000));
				if ($rootScope.isActiveProcesos) {
					deferred.resolve("Sincronizacion de Granel Activado");
					return deferred.promise;
				}
			}

			$scope.sincTpvAppD00ProducGranetByProducGranet = function (arrayProductGranel) {
				var bndContinuar = true;
				for (var i = 0; i < arrayProductGranel.length; i++) {
					// if(!arrayProductGranel[i].statusSync){
					console.log("for... arrayGranel[i].statusSync:" + arrayProductGranel[i].statusSync, arrayProductGranel[i]);
					$scope.sendProductGranelServer(arrayProductGranel.item(i).timestamp, arrayProductGranel.item(i).object, arrayProductGranel, i);
					bndContinuar = false;
					break;
					// }
				}
				if (bndContinuar) {
					console.log("Success, termino el sinc de granel!");
					$scope.Sync_granel();
				}
				// $scope.sincTpvAppD00SaleBySaleFinish(versionVentas);
			};

			$scope.sendProductGranelServer = function (timestamp, Transaction, arrayProductGranel, indexGlobal) {
				var failFunction = function (msg) {
					if (msg)
						// $scope.messageShow("No se pudo guardar en el servidor, no se podra sincronizar en estos momentos.");
						console.log("Error al subir el producto a granel");
					$scope.Sync_granel();
				};
				if (infoService.error) {
					failFunction(infoService.descripcionError);
				} else {
					var fSuccess = function (TransactionEncripter) {
						var requestAP = {
							"request": {
								"transaccion": TransactionEncripter,
								"@xmlns": "http://xml.netbeans.org/schema/entradaProductosSchema"
							}
						};

						var sucesstransactionAP = function (objService) {

							if (objService.response.error && objService.response.error != "false") {
								failFunction("¡Error " + objService.response.idError + "! " + objService.response.msg);
							} else {
								var fSuccessDAP = function (respMsgDese) {
									var registroResp = JSON.parse(respMsgDese);

									if (registroResp) {
										var functionProd = function () {//Funcion update id Producto
											var functionObjecSincInventario = function (tx, rsInv) {
												var functionFinishUpdateInventario = function () {//Ultima funcion succes del update de inventario
													//Una vez que termine el update de Inventario, se inicia el update de Ventas
													//Funcion para editar el objeto sinc de ventas
													var functionObjecSincVentas = function (tx, rsVent) {

														var functionFinishObjecSincVentas = function () {//Ultima funcion despues de hacer el update en el sinc de ventas
															//Se eliminara del array y de la tabla el registro
															var condition2 = " timestamp = ? AND type = ?";
															var arraydataCond2 = [timestamp, 'inventarioGranel'];
															dbSql.deleteRow("Synchronization", condition2, arraydataCond2, function () {
																for (var j = 0; j < $rootScope.Array_syncGranel.length; j++) {
																	if ($rootScope.Array_syncGranel[j] == String(registroResp.upc)) {
																		$rootScope.Array_syncGranel.splice(j, 1);
																		break;
																	}
																}
																var newArrayPG = [];
																newArrayPG.item = function (i) {
																	return this[i];
																}
																for (var h = 0; h < arrayProductGranel.length; h++) {
																	if (indexGlobal != h)
																		newArrayPG.push(arrayProductGranel[h]);
																}
																// arrayProductGranel[indexGlobal].statusSync = true;
																$scope.sincTpvAppD00ProducGranetByProducGranet(newArrayPG);
															});
														}
														if (rsVent.rows.length > 0) {
															var fUpdateVentas = function () {
																console.log("Unpdate row sinc inventario");
															}
															for (var i = 0; i < rsVent.rows.length; i++) {
																var object = JSON.parse(rsVent.rows.item(i).object);
																if (object.producto) {
																	if (!Array.isArray(object.producto))
																		object.producto = new Array(object.producto);

																	for (var index = 0; index < object.producto.length; index++) {
																		if (object.producto[index].prodId == registroResp.upc) {
																			object.producto[index].prodId = registroResp.id;
																		}
																	}
																	var objUpdate = {
																		object: JSON.stringify(object)
																	}
																	var useFunctionSuccess = fUpdateVentas;
																	if (i == (rsVent.rows.length - 1)) {
																		useFunctionSuccess = functionFinishObjecSincVentas;
																	}
																	var tempTimeStamp = object.timeStamp;
																	if (!tempTimeStamp) {
																		tempTimeStamp = object.timestamp
																	}
																	dbSql.updateRows("Synchronization", objUpdate, "timestamp = ? AND type = ?", [tempTimeStamp, 'venta'], useFunctionSuccess);
																}

															}
														} else {//fin if length>0
															functionFinishObjecSincVentas();
														}
													}
													dbSql.selectRows("Synchronization", ["*"], "type = ? AND object like ?", ['venta', '%' + registroResp.upc + '%'], functionObjecSincVentas);

												}//Fin de ultimo update de inventario
												if (rsInv.rows.length > 0) {
													var fUpdateInventary = function () {
														console.log("Unpdate row sinc inventario");
													}

													for (var i = 0; i < rsInv.rows.length; i++) {
														var object = JSON.parse(rsInv.rows.item(i).object);
														var itemObjet = object.object;
														if (itemObjet.Id == registroResp.upc) {
															itemObjet.Id = registroResp.id;
														}
														object.object = itemObjet;
														var objUpdate = {
															object: JSON.stringify(object)
														}
														var useFunctionSuccess = fUpdateInventary;
														if (i == (rsInv.rows.length - 1)) {
															useFunctionSuccess = functionFinishUpdateInventario;
														}
														var tempTimeStamp = object.timeStamp;
														if (!tempTimeStamp) {
															tempTimeStamp = object.timestamp
														}
														dbSql.updateRows("Synchronization", objUpdate, "timestamp = ? AND type = ?", [tempTimeStamp, 'inventario'], useFunctionSuccess);
													}
												} else {
													functionFinishUpdateInventario();
												}
											}
											dbSql.selectRows("Synchronization", ["*"], "type = ? AND object like ?", ['inventario', '%' + registroResp.upc + '%'], functionObjecSincInventario);
										}

										var idProducto = {
											"id": registroResp.id
										};
										dbSql.updateRows("tb_inventario", idProducto, "codigoBarras = ?", [registroResp.upc], functionProd);

									} else {
										if (registroResp.error == false) {
											alert("Acción no satisfactoria: " + registroResp.msg);
										}
										$scope.messageShow("No fue aprobado la transaccion");
									}
								}
								desencriptarThread(objService.response.msg, fSuccessDAP, failFunction, null, "", keytransaction);
							}
						} //fin sucesstransaRefere...
						servicioGeneralEntryPoint(urlAltaProductos, JSON.stringify(requestAP), sucesstransactionAP, failFunction);
					}
					encriptarThread(Transaction, fSuccess, failFunction, null, "", keytransaction);
				}
			}

			$scope.processingSincTPVInventoryOnDemand = false;
			$scope.sendInventory = function (callbackSendInventory) {
				if (!$scope.processingSincTPVInventoryCicle) {
					$scope.processingSincTPVInventoryOnDemand = true;
					if ($rootScope.networkStatusConnection) {
						console.log("Sincronizando con TPV-inventory OnDemand.........");
						if (dbSql != null) {
							var arrayColumns = ["*"];
							var condition = "type = ? LIMIT 100";
							var arrayData = ['inventario'];

							var functionSuccess = function (tx, rs) {
								if (rs.rows.length > 0) {
									var arrayInventary = [];
									for (var i = 0; i < rs.rows.length; i++) {
										arrayInventary.push(JSON.parse(rs.rows.item(i).object));
									}

									$serviceGeneral.doSyncMovInv(arrayInventary).then(
										function (response) {
											let respMsg = response.inventario;
											var movimientoArray = null;
											if (Array.isArray(respMsg.movimiento))
												movimientoArray = respMsg.movimiento;
											else
												movimientoArray = new Array(respMsg.movimiento);

											var versionId = null;
											for (var i = 0; i < movimientoArray.length; i++) {
												if (movimientoArray[i].text == "OK") {
													//alert("Se sincronizo correctamente.");
													console.log("IGUALANDO movimientos PARA ELIMINAR REGISTRO: arrayInventary[i].timeStamp==movimientoArray[i].timeStamp ,", arrayInventary[i].timeStamp, "==", movimientoArray[i].timeStamp);
													if (arrayInventary[i].timeStamp == movimientoArray[i].timeStamp) {
														if (movimientoArray[i].id) {
															versionId = movimientoArray[i].id;
														}
														var condition = " object = ? AND type = ?";
														var arraydataCond = [JSON.stringify(arrayInventary[i]), "inventario"];
														dbSql.deleteRow("Synchronization", condition, arraydataCond);
													} else { //Se asegura borrar el row de la tabla Synchronization
														console.log("Buscando timeStamp del array movimiento de Inventario");
														for (var a = 0; a < arrayInventary.length; a++) {
															if (arrayInventary[a].timeStamp == movimientoArray[i].timeStamp) {
																console.log("Se encontro el timeStamp, se borrara");
																var condition2 = " object = ? AND type = ?";
																var arraydataCond2 = [JSON.stringify(arrayInventary[a]), "inventario"];//arrayInventary[a]
																dbSql.deleteRow("Synchronization", condition2, arraydataCond2);
															}
														}
													}
													if (callbackSendInventory != null && typeof callbackSendInventory == "function") {
														callbackSendInventory();
													}
												} else {
													console.log("Error al guardar el inventario para sincronizar (BAD)");
												}
											}
											/*SE OMITE PORQUE REALMENTO NO AYUDA A LA SINCRONIZACION
											$scope.setVersionSyncInventory(versionId);
											*/
											$scope.processingSincTPVInventoryOnDemand = false;
											$scope.saveLastDateSendInventory();
										},
										function (error) {
											console.log(error);
											$scope.processingSincTPVInventoryOnDemand = false;
										}
									).catch(
										function (error) {
											console.log(error);
											$scope.processingSincTPVInventoryOnDemand = false;
										}
									);

								} else {//if row Length>0
									console.log(".... Sin inventario para sincronizar");

									if ($('#modalLoading').hasClass("in")) {
										console.log("Se va a cerrar la capa gris por 4735");
										$('#modalLoading').modal('hide');
										$scope.refreshViewToFinishSyncronation();
									}

									$scope.saveLastDateSendInventory();
									$scope.processingSincTPVInventoryOnDemand = false;
								}
							};
							if ($rootScope.Array_syncGranel.length > 0) {
								var conditionGranel = "";
								var arrayConditionDate = [];
								for (var i = 0; i < $rootScope.Array_syncGranel.length; i++) {
									conditionGranel += "object like ? OR ";
									arrayConditionDate.push("%" + $rootScope.Array_syncGranel[i] + "%");
								}
								conditionGranel = conditionGranel.substring(0, conditionGranel.length - 3);
								dbSql.makeInDB("SELECT * FROM Synchronization WHERE type = 'inventario' AND timestamp NOT IN (SELECT timestamp FROM Synchronization WHERE (" + conditionGranel + ")) LIMIT 10", arrayConditionDate, functionSuccess)
							} else {
								dbSql.selectRows("Synchronization", arrayColumns, condition, arrayData, functionSuccess);
							}
						}//Fin dbSQL
						else {
							$scope.processingSincTPVInventoryOnDemand = false;
						}
					}//Fin if Conexion
					else {
						$scope.processingSincTPVInventoryOnDemand = false;
					}
				} else {
					console.log("Se esta ejecutando sincronizacion de inventario por ciclo");
				}
			}

			/*Sincronizar Inventario TPV-APPD00*/
			$scope.processingSincTPVInventoryCicle = false;
			$scope.sincTPVInventory = function (varbnd) {
				if ($rootScope.isActiveProcesos)
					var deferred = $q.defer();
				if (startInitSyncedInventary == false && varbnd || startInitSyncedInventary == true && !varbnd) {
					startInitSyncedInventary = true;
					if ($rootScope.isActiveProcesos)
						deferred.resolve("Sincronizacion de sincTPVInventory exitoso");
					setTimeout(function () {
						if (!$scope.processingSincTPVInventoryOnDemand) {
							$scope.processingSincTPVInventoryCicle = true;
							if ($rootScope.networkStatusConnection) {
								console.log("Inicia Proceso De Envío de Movimientos de Inventario.");
								var errorSync = function () {
									if ($('#modalLoading').hasClass("in")) {
										console.log("Se va a cerrar la capa gris por la linea 4788");
										$('#modalLoading').modal('hide');
										$scope.refreshViewToFinishSyncronation();
									}
									$("#icon_download").addClass("hide");
								};
								if (dbSql != null) {

									var arrayColumns = ["*"];
									var condition = "type = ? LIMIT 100";
									var arrayData = ['inventario'];

									var functionSuccess = function (tx, rs) {
										if (rs.rows.length > 0) {
											console.log("Genera arraglo de movimientos de inventario.");
											var arrayInventary = [];

											for (var i = 0; i < rs.rows.length; i++) {
												arrayInventary.push(JSON.parse(rs.rows.item(i).object));
											}

											$serviceGeneral.doSyncMovInv(arrayInventary).then(
												function (response) {
													let respMsg = response.inventario;
													var movimientoArray = null;
													if (Array.isArray(respMsg.movimiento))
														movimientoArray = respMsg.movimiento;
													else
														movimientoArray = new Array(respMsg.movimiento);

													for (var i = 0; i < movimientoArray.length; i++) {
														if (movimientoArray[i].text == "OK") {

															console.log("IGUALANDO movimientos PARA ELIMINAR REGISTRO: arrayInventary[i].timeStamp==movimientoArray[i].timeStamp ,", arrayInventary[i].timeStamp, "==", movimientoArray[i].timeStamp);
															if (arrayInventary[i].timeStamp == movimientoArray[i].timeStamp) {
																if (movimientoArray[i].id) {
																	versionId = movimientoArray[i].id;
																}
																// alert("dilete rows");
																var condition = "object = ? AND type = ?"; //
																var arraydataCond = [JSON.stringify(arrayInventary[i]), "inventario"];//JSON.stringify(arrayInventary[i]),"inventario"
																dbSql.deleteRow("Synchronization", condition, arraydataCond, errorSync);
															} else { //Se asegura borrar el row de la tabla Synchronization
																console.log("Buscando timeStamp del array movimiento de Inventario");
																for (var a = 0; a < arrayInventary.length; a++) {
																	if (arrayInventary[a].timeStamp == movimientoArray[i].timeStamp) {
																		console.log("Se encontro el timeStamp, se borrara");
																		var condition2 = " object = ? AND type = ?";
																		var arraydataCond2 = [JSON.stringify(arrayInventary[a]), "inventario"];
																		dbSql.deleteRow("Synchronization", condition2, arraydataCond2, errorSync);
																	}
																}
															}
														} else {
															console.log("Error al guardar el inventario para sincronizar (BAD)");
														}
													}
													$scope.processingSincTPVInventoryCicle = false;
													$scope.sincTPVInventory();
													$scope.saveLastDateSendInventory();
												},
												function (error) {
													console.log(error);
													$scope.processingSincTPVInventoryCicle = false;
													$scope.sincTPVInventory();
												}
											).catch(
												function (error) {
													console.log(error);
													$scope.processingSincTPVInventoryCicle = false;
													$scope.sincTPVInventory();
												}
											);

										} else {//if row Length>0
											console.log("Sin inventario para sincronizar");

											$scope.refreshViewToFinishSyncronation();

											$scope.saveLastDateSendInventory();
											$scope.processingSincTPVInventoryCicle = false;
											$scope.sincTPVInventory();
										}
									};
									if ($rootScope.Array_syncGranel.length > 0) {
										var conditionGranel = "";
										var arrayConditionDate = [];
										for (var i = 0; i < $rootScope.Array_syncGranel.length; i++) {
											conditionGranel += "object like ? OR ";
											arrayConditionDate.push("%" + $rootScope.Array_syncGranel[i] + "%");
										}
										conditionGranel = conditionGranel.substring(0, conditionGranel.length - 3);
										dbSql.makeInDB("SELECT * FROM Synchronization WHERE type = 'inventario' AND timestamp NOT IN (SELECT timestamp FROM Synchronization WHERE (" + conditionGranel + ")) LIMIT 10", arrayConditionDate, functionSuccess, errorSync)
									} else {
										dbSql.selectRows("Synchronization", arrayColumns, condition, arrayData, functionSuccess, errorSync);
									}
								}//Fin dbSQL
								else {
									$scope.processingSincTPVInventoryCicle = false;
									$scope.sincTPVInventory();
								}
							} else {//Fin if Conexion
								$scope.processingSincTPVInventoryCicle = false;
								$scope.sincTPVInventory();
							}
						} else {
							console.log("Se esta ejecutando sincronizacion de inventario por OnDemand")
							setTimeout(function () {
								$scope.sincTPVInventory();
							}, 60000);
						}
					}, 60000);

				}//Fin bandera startInitSyncedInventary
				else {
					if ($rootScope.isActiveProcesos)
						deferred.reject("No inicio sincTPVInventory");
				}
				if ($rootScope.isActiveProcesos)
					return deferred.promise;
			};

			/*Sincronizar Ventas e Inventario TPV-APPD00*/
			$scope.ultimaVersionVentas = 0;
			$scope.firstSynced = false
			var startInitSynced = false;
			$scope.downloadSalesInventory = function (changeTime) {
				let deferredSyncTpvAppD00 = null;
				if ($rootScope.isActiveProcesos) {
					deferredSyncTpvAppD00 = $q.defer();
				}

				$scope.firstSynced = false;
				let waitTime = 0;
				if (changeTime) {//Proceso inicial, no espera tiempo para ejecutarse
					waitTime = 0;
					console.warn("Se prepara consulta de inventario inmediata.");
				} else {
					waitTime = (4 * 60 * 1000);//4 Minutos de espera
					console.warn("Se prepara consulta de inventario en 4 mins.");
				}

				setTimeout(function () {
					if (startInitSynced == false) {
						startInitSynced = true;
						if ($rootScope.networkStatusConnection) {
							console.log("Inicia Proceso de Sync de Inventario y Ventas");
							if (dbSql != null) {
								var arrayColumns = ["*"];
								var condition = "1 = 1 LIMIT 1";
								var arrayData = [];

								var functionSuccess = function (tx, rs) {
									var versionVentas = 0;
									var versionInventarios = -1;
									if (rs.rows.length > 0) {
										if (rs.rows.item(0).sincVersionVentas) {
											versionVentas = parseInt(rs.rows.item(0).sincVersionVentas);
										}
										if (rs.rows.item(0).sincVersionInventarios) {
											versionInventarios = parseInt(rs.rows.item(0).sincVersionInventarios);
										}
										if (rs.rows.item(0).versionComisiones && versionComisiones != rs.rows.item(0).versionComisiones) {
											console.log("CARGAR VERSION DE COMISIONES", "de ", versionComisiones, "a", rs.rows.item(0).versionComisiones);
											versionComisiones = rs.rows.item(0).versionComisiones;
										}
									} else {
										datasTest = {
											sincVersionVentas: 0,
											sincVersionInventarios: -1,
											versionComisiones: versionComisiones
										};
										dbSql.insertRow("VersionInformation", datasTest, function () {
											console.log("inserto Versiones en 0");
										});
									}
									//Banderas de sincronización
									synced = true;
									$scope.ultimaVersionVentas = versionVentas;

									if (versionInventarios == -1) {
										$scope.firstSynced = true;
									}

									$scope.downloadInvInicial(versionInventarios).then(
										function (versionInventariosProcesada) {
											versionInventarios = versionInventariosProcesada;

											$("#icon_download").removeClass("hide");

											//Se migra servicio a lambda
											$serviceGeneral.doSync(versionVentas, versionInventarios).then(
												function (response) {
													let arrayInventario = [];
													if (response.inventariosSync.inventario) {
														arrayInventario = response.inventariosSync.inventario;
													}
													$scope.sincTpvAppD00InventaryByInventary(arrayInventario, parseInt(response.inventariosSync.versionInventario), response.ventasSync);
													if (deferredSyncTpvAppD00 != null) {
														deferredSyncTpvAppD00.resolve("downloadSalesInventory Terminado.");
													}
												},
												function (error) {
													console.error("¡Error sincronización Sinc " + error);
													$("#icon_download").addClass("hide");
													startInitSynced = false;
													$scope.downloadSalesInventory();
													if (deferredSyncTpvAppD00 != null) {
														deferredSyncTpvAppD00.reject("downloadSalesInventory iniciado previamente");
													}
												}
											).catch(
												function (error) {
													console.error("¡Error sincronización Sinc " + error);
													$("#icon_download").addClass("hide");
													startInitSynced = false;
													$scope.downloadSalesInventory();
													if (deferredSyncTpvAppD00 != null) {
														deferredSyncTpvAppD00.reject("downloadSalesInventory iniciado previamente");
													}
												}
											);
										},
										function (error) {
											console.log(error);
											errorDescargaInventario = true;
											if (deferredSyncTpvAppD00 != null) {
												deferredSyncTpvAppD00.resolve("downloadSalesInventory terminado con error en descarga inicial: " + error);
											}
										}
									);
								}; //functionSuccess
								dbSql.selectRows("VersionInformation", arrayColumns, condition, arrayData, functionSuccess);
							} else {//BDSQL
								if (deferredSyncTpvAppD00 != null) {
									deferredSyncTpvAppD00.reject("downloadSalesInventory sin conexion a la base de datos.");
								}
								startInitSynced = false;
								$scope.downloadSalesInventory();
							}
						} else {//Fin if Conexion
							if (deferredSyncTpvAppD00 != null) {
								deferredSyncTpvAppD00.reject("downloadSalesInventory sin conexion de internet");
							}
							startInitSynced = false;
							$scope.downloadSalesInventory();
						}
					} else {//Fin else bandera startInitSynced
						console.error("downloadSalesInventory iniciado previamente");
						if (deferredSyncTpvAppD00 != null) {
							deferredSyncTpvAppD00.reject("downloadSalesInventory iniciado previamente");
						}
					}
				}, waitTime);

				if (deferredSyncTpvAppD00 != null) {
					return deferredSyncTpvAppD00.promise;
				}
			};
			/**/

			/**
			 * FUNCIÓN DE DESACARGA INICIAL DE INVENTARIO
			 */
			$scope.downloadInvInicial = function (localVersionInventario) {
				let deferred = $q.defer();
				if (localVersionInventario == -1) {
					//Descargamos el inventario inicial
					let request = {
						"idUsuarioMovil": parseInt(infoService.idTienda),
						"devId": parseInt(infoService.idUsuarioOrigen)
					};
					$serviceGeneral.getInvRot(request).then(
						function (response) {
							if (response.inventario && response.inventario.length > 0) {
								console.log("Proceso de descarga de inventario inicial.");
								let promiseDescargaInventarioInicial = $scope.descargaInventarioInicial(response.inventario, parseInt(response.versionInventario));
								promiseDescargaInventarioInicial.then(function (msg) {
									errorDescargaInventario = false;
									$('#reintar_descarga_inventario_button').css('display', 'none');
									let tempDatasTest = {
										sincVersionInventarios: response.versionInventario
									};
									dbSql.updateRows("VersionInformation", tempDatasTest, [], [], function () {
										console.log("Actualiza version de INVENTARIO");
									});
									deferred.resolve(response.versionInventario);
								}, function (reason) {
									//Error se cambia la bandera para pedir el reintento.
									console.log("Error en la descarga inicial de inventario " + reason);
									errorDescargaInventario = true;
									deferred.reject(reason);
								}, function (update) {
									console.log("Descargando inventario " + update + "%");
									$(".download_text").html("Descargando inventario " + update + "%");
								});
							} else {
								console.log("No hay inventario inicial que procesar.");
								deferred.resolve("OK");
							}
						},
						function (error) {
							console.log(error);
							deferred.reject(error);
						}
					).catch(
						function (error) {
							console.log(error);
							deferred.reject(error);
						}
					);
				} else {
					deferred.resolve(localVersionInventario);
				}
				return deferred.promise;
			}

			var descargaInvInicialEnProceso = false;
			$scope.botonDescargaInventario = function () {
				if (!descargaInvInicialEnProceso) {
					descargaInvInicialEnProceso = true;
					$(".download_text").html("Descargando inventario.");
					//Ocultar botóno
					$('#reintar_descarga_inventario_button').css('display', 'none');
					//Monstrar circulo de proceso
					$("#icon_download").removeClass("hide");
					$rootScope.isActiveProcesos = true;
					var promise = $scope.downloadSalesInventory(true);
					promise.then(function (msg) {
						if (errorDescargaInventario) {
							//Monstrar circulo de proceso
							$(".download_text").html("Error descargando Inventario.");
							$("#icon_download").addClass("hide");
							$('#reintar_descarga_inventario_button').css('display', 'block');
							if (!$('#modalLoading').hasClass("in")) {
								$('#modalLoading').modal("show");
							}
							$rootScope.isActiveProcesos = false;
							errorDescargaInventario = true;
							descargaInvInicialEnProceso = false;
						} else {
							//Monstrar circulo de proceso
							errorDescargaInventario = false;
							descargaInvInicialEnProceso = false;
							$rootScope.isActiveProcesos = false;
							$scope.deferredSync = null;
							console.log("Se va a cerrar la capa gris por la linea 5194");
							$('#modalLoading').modal('hide');
							if ($('#modalLoading').hasClass("in")) {
								$('#modalLoading').removeClass("in");
								$('#modalLoading').hide();
							}
							//Se ejecuta el proceso de permisos de ubicacion
							$scope.getLocationDay();
						}
					}, function (err) {
						//Monstrar circulo de proceso
						$("#icon_download").addClass("hide");
						$('#reintar_descarga_inventario_button').css('display', 'block');
						if (!$('#modalLoading').hasClass("in")) {
							$('#modalLoading').modal("show");
						}
						$rootScope.isActiveProcesos = false;
						errorDescargaInventario = true;
						descargaInvInicialEnProceso = false;
					});
				}
			};

			$scope.descargaInventarioInicial = function (arrayInventario, versionInventario) {
				var deferDescargaInventarioInicial = $q.defer();
				var completado = 0;
				var promises = [];

				for (var i = 0; i < arrayInventario.length; i++) {
					(function (i) {
						var objProduct = arrayInventario[i];
						if (objProduct instanceof Object != false) {
							var promiseUpsertProducto = $scope.upsertProducto(objProduct).catch((e) => { console.log("descargaInventarioInicial con errores, Catch: " + e); });
							promises.push(promiseUpsertProducto);
							promiseUpsertProducto.then(function (msg) {
								completado++;
								var porcentajeAvance = parseInt((completado * 100) / arrayInventario.length);
								deferDescargaInventarioInicial.notify(porcentajeAvance);
							});
						}
					})(i);
				}

				Promise.all(promises).then(() => {
					var fSuccessVerInv = function () {
						deferDescargaInventarioInicial.resolve("DescargaInventarioInicial Terminado.");
					}

					var fError = function () {
						deferDescargaInventarioInicial.reject("No se pudo actualizar la version de inventario.");
					}
					//Actualiza la version de inventario
					datasTest = {
						sincVersionInventarios: parseInt(versionInventario)
					};
					dbSql.update("VersionInformation", datasTest, [], [], fSuccessVerInv, fError);
				});

				return deferDescargaInventarioInicial.promise;
			}

			$scope.upsertProducto = function (objProduct) {
				var deferUpsertProducto = $q.defer();

				//Valida idProducto y codigo de codigoBarras
				if (objProduct.id == null || objProduct.codigoDeBarras == null) {
					deferUpsertProducto.reject("Error, faltan parametros requeridos.");
				} else if (objProduct.id <= 0 || !$.isNumeric(objProduct.codigoDeBarras)) {
					deferUpsertProducto.reject("Error, faltan parametros requeridos.");
				} else {
					var functionNotExist = function () {
						var objProd = {};
						objProd.id = objProduct.id + "";
						objProd.nombre = objProduct.nombre;
						objProd.descripcion = objProduct.descripcion;
						objProd.idUnidadDeMedida = objProduct.idUnidadDeMedida;
						objProd.cantidad = objProduct.cantidad;
						objProd.idSubcategoria = objProduct.idSubcategoria;
						objProd.idFabricante = objProduct.idFabricante;
						objProd.pathSmallBitmap = (objProduct.imagePath ? objProduct.ImagePath : "productos/" + objProduct.codigoDeBarras + ".png");
						objProd.codigoBarras = objProduct.codigoDeBarras;
						objProd.precioCompra = objProduct.precioCompra;
						objProd.precioVenta = objProduct.precioVenta;
						objProd.isAgranel = objProduct.isAgranel;
						objProd.idDistribuidorExterno = objProduct.idDistribuidorExterno;
						objProd.idDistribuidorVM = objProduct.idDistribuidorVM;
						objProd.existenciaMinima = 0;
						objProd.existenciaOptima = 0;
						objProd.numProdExistencia = (parseFloat(objProduct.numProdExistencia) > 0) ? objProduct.numProdExistencia : 0;
						objProd.productoEnCero = $scope.isProductoConExistenciaCero(objProduct.numProdExistencia);
						objProd.rotacion = objProduct.rotacion;
						objProd.favorito = (objProduct.isFavorito ? objProduct.isFavorito : false);
						objProd.isMultiprod = false;
						objProd.forzarPrecio = false;
						var fSuccess = function (tx, rs) {
							factoryDownload.service4(objProd.pathSmallBitmap, [], null, objProd.codigoBarras);
							console.log("Se ha dado de alta con exito: ", objProd, JSON.stringify(objProd));
							deferUpsertProducto.resolve("Se ha dado de alta con exito.");
						};
						var fError = function (err) {
							console.log("Error al insertar en base de datos: " + err.message);
							deferUpsertProducto.reject("Error al insertar en base de datos.");
						};
						dbSql.insert("tb_inventario", objProd, fSuccess, fError);
					};
					var functionExist = function (tx, rs) {
						console.log("Exite el producto Inventario ID: " + objProduct.id);
						var objProd = {};
						objProd.id = objProduct.id + "";
						objProd.nombre = objProduct.nombre;
						objProd.descripcion = objProduct.descripcion;
						objProd.idUnidadDeMedida = objProduct.idUnidadDeMedida;
						objProd.cantidad = objProduct.cantidad;
						objProd.idSubcategoria = objProduct.idSubcategoria;
						objProd.idFabricante = objProduct.idFabricante;
						objProd.pathSmallBitmap = (objProduct.imagePath ? objProduct.imagePath : "productos/" + objProduct.codigoDeBarras + ".png");
						objProd.codigoBarras = objProduct.codigoDeBarras;
						objProd.precioCompra = objProduct.precioCompra;
						objProd.precioVenta = objProduct.precioVenta;
						objProd.isAgranel = objProduct.isAgranel;
						objProd.idDistribuidorVM = objProduct.idDistribuidorVM;
						objProd.numProdExistencia = (parseFloat(objProduct.numProdExistencia) > 0) ? objProduct.numProdExistencia : 0;
						objProd.productoEnCero = $scope.isProductoConExistenciaCero(objProduct.numProdExistencia);
						objProd.rotacion = objProduct.rotacion;
						if (objProduct.isFavorito !== undefined) {
							objProd.favorito = (objProduct.isFavorito ? objProduct.isFavorito : false);
						}
						console.log("Actualiza producto en inventario: ", objProd, JSON.stringify(objProd));
						var arrayCondition = ["id = ? or codigoBarras = ?"];
						var arrayDataCondition = [objProduct.id, objProduct.codigoDeBarras];
						var fSuccess = function (tx, rs) {
							factoryDownload.service4(objProd.pathSmallBitmap, [], null, objProd.codigoBarras);
							console.log("Se ha actualizado el producto con exito.");
							deferUpsertProducto.resolve("Se ha actualizado el producto con exito.");
						};
						var fError = function (err) {
							console.log("Error al actualizar producto." + err.message);
							deferUpsertProducto.reject("Error al actualizar producto." + err.message);
						};
						dbSql.update("tb_inventario", objProd, arrayCondition, arrayDataCondition, fSuccess, fError);
					};

					var arrayColumns = ["*"];
					var condition = " id = ? or codigoBarras = ? ";
					var arrayData = [objProduct.id, objProduct.codigoDeBarras];
					var functionSuccess = function (tx, rs) {
						if (rs.rows.length > 0) {
							functionExist();
						} else {
							functionNotExist();
						}
					};
					dbSql.selectRows("tb_inventario", arrayColumns, condition, arrayData, functionSuccess);
				}
				return deferUpsertProducto.promise;
			}

			$scope.refreshViewToFinishSyncronation = function () {
				var currentPath = $location.path();
				/* Se omite el ocultar la capa gris
				if($('#modalLoading').hasClass("in")){
					$('#modalLoading').removeClass("in");
					$('#modalLoading').hide();
				}*/
				if (currentPath == '/inventario') {
					$rootScope.$emit("rootOrdenarInventario", false);
				}
			};

			$scope.guardaProductoIfNotExist = function (nuevoProducto) {
				var deferGuardaProductoIfNotExist = $q.defer();
				var functionSuccessConsultInventario = function (tx, rs) {
					if (!rs.rows.length > 0) {
						//Valida idProducto y codigo de codigoBarras
						if (nuevoProducto.prodId == null || nuevoProducto.upc == null) {
							deferGuardaProductoIfNotExist.reject("Error, faltan parametros requeridos.");
						} else if (nuevoProducto.prodId <= 0 || !$.isNumeric(nuevoProducto.upc)) {
							deferGuardaProductoIfNotExist.reject("Error, faltan parametros requeridos.");
						} else {
							var productoNuevo = {};
							productoNuevo.idUnidadDeMedida = 10000;
							productoNuevo.cantidad = 0;
							productoNuevo.idSubcategoria = 10000;
							productoNuevo.isAgranel = false;
							productoNuevo.idFabricante = "77";
							productoNuevo.isMultiprod = false;
							productoNuevo.forzarPrecio = false;
							productoNuevo.id = nuevoProducto.prodId + "";
							productoNuevo.nombre = nuevoProducto.nombre;
							productoNuevo.descripcion = nuevoProducto.descripcion;
							productoNuevo.pathSmallBitmap = "productos/" + nuevoProducto.upc + ".png";
							productoNuevo.codigoBarras = nuevoProducto.upc;
							productoNuevo.precioCompra = nuevoProducto.costo;
							productoNuevo.precioVenta = nuevoProducto.precio;
							productoNuevo.idDistribuidorExterno = 0;
							productoNuevo.idDistribuidorVM = "";
							productoNuevo.existenciaMinima = 0;
							productoNuevo.existenciaOptima = 0;
							productoNuevo.numProdExistencia = nuevoProducto.existencia;
							productoNuevo.productoEnCero = $scope.isProductoConExistenciaCero(nuevoProducto.existencia);
							productoNuevo.rotacion = 0;
							productoNuevo.favorito = false;

							console.log("productoNuevo", productoNuevo);
							factoryDownload.service4(productoNuevo.pathSmallBitmap);
							var functionSuccess = function () {
								console.log("Se guardo nuevo producto");
								//if(newProduct.isAgranel == true || newProduct.isAgranel == "true"){
								if (productoNuevo.isAgranel == true || productoNuevo.isAgranel == "true") {
									$rootScope.getBulkProductsFromInventory();
									if (!$scope.$$phase) $scope.$apply();// try{$scope.$apply();}catch(err){}
								}
								deferGuardaProductoIfNotExist.resolve("Producto registrado correctamente.");
							}

							var functionError = function (error) {
								console.log("Error al registrar el producto." + error);
								deferGuardaProductoIfNotExist.reject("Error al registrar el producto.");
							}

							dbSql.insertOrReplace("tb_inventario", productoNuevo, functionSuccess, functionError);
						}
					} else {
						console.log("Producto previamente registrado: ", rs.rows);
						deferGuardaProductoIfNotExist.resolve("Producto previamente registrado.");
					}
				}
				if (nuevoProducto.prodId != "-1" && nuevoProducto.prodId != "-2" && nuevoProducto.prodId != "-3" && nuevoProducto.existencia != null) {
					var arrayColumns = ["*"];
					var condition = " id = ?";
					var arrayData = [nuevoProducto.prodId];
					dbSql.selectRows("tb_inventario", arrayColumns, condition, arrayData, functionSuccessConsultInventario);
				} else {
					//Producto no aplicable para inventario.
					deferGuardaProductoIfNotExist.resolve("Producto no aplicable para inventario.");
				}
				return deferGuardaProductoIfNotExist.promise;
			}

			$scope.guardaDetalleVenta = function (arrayObjProducts) {
				var defer = $q.defer();
				var funcSucc = function () {
					defer.resolve("Detalle de venta guardado.");
				}
				dbSql.insertArrayRows("tb_salidas_detalle_ventas_vm", arrayObjProducts, funcSucc);
				return defer.promise;
			}

			$scope.guardaVenta = function (ventaNueva, arrayObjProducts) {
				var defer = $q.defer();
				var fSuccess = function (tx, rs) {
					for (var key in arrayObjProducts) {
						if (!arrayObjProducts.hasOwnProperty(key)) continue;
						// arrayObjProducts[key]["idVenta"] = rs.insertId;
						arrayObjProducts[key]["idVenta"] = ventaNueva.id;
					}
					console.log("Modificados arrayObjProducts...", arrayObjProducts);
					var promiseGuardaDetalleVenta = $scope.guardaDetalleVenta(arrayObjProducts);
					promiseGuardaDetalleVenta.then(function (msg) {
						defer.resolve("Venta registrada correctamente.");
					});
				}

				var fError = function (error) {
					console.log("Error al guardar la venta: ", error);
					defer.reject("Error al guardar la venta.");
				}

				dbSql.insert("tb_salidas_ventas_vm", ventaNueva, fSuccess, fError);
				return defer.promise;
			}

			$scope.guardaVentas = function (arrayVentas, versionVentas, firstSync) {
				var defer = $q.defer();
				var promisesVentas = [];
				console.log("Cantidad de ventas: " + arrayVentas.length);
				for (var i = 0; i < arrayVentas.length; i++) {
					var uuid = device.uuid;
					var arrayProductos = [];
					if (arrayVentas[i].productos) {
						if (Array.isArray(arrayVentas[i].productos))//Verificar que sea array Productos
							arrayProductos = arrayVentas[i].productos;
						else
							arrayProductos = new Array(arrayVentas[i].productos);
					}

					var ganancia = 0;
					var cost = 0;
					var arrayObjProducts = [];
					var sumarTotalVentaTA = 0;

					console.log("Cantidad de productos: " + arrayProductos.length);
					for (var j = 0; j < arrayProductos.length; j++) {
						var objProduct = {};
						objProduct.idProd = arrayProductos[j].prodId;
						objProduct.PrecioVenta = parseFloat(arrayProductos[j].precio);
						objProduct.total = parseFloat(arrayProductos[j].total);
						objProduct.PrecioCompra = parseFloat(arrayProductos[j].costo);
						objProduct.gananciaNeta = parseFloat(arrayProductos[j].total) - parseFloat(arrayProductos[j].costo);
						objProduct.descuento = arrayProductos[j].descuento;
						objProduct.subtotal = parseFloat(arrayProductos[j].subtotal);
						objProduct.idOferta = arrayProductos[j].idOferta;
						objProduct.nombre = arrayProductos[j].nombre;
						objProduct.cantidad = parseFloat(arrayProductos[j].piezas);

						//Validar Producto de Recarga
						if (arrayProductos[j].prodId == -1 || arrayProductos[j].prodId == "-1") {
							sumarTotalVentaTA = sumarTotalVentaTA + parseFloat(arrayProductos[j].total);
						}
						//Validar Producto de Pago de servicio
						if (arrayProductos[j].prodId == -2 || arrayProductos[j].prodId == "-2") {
							sumarTotalVentaTA = sumarTotalVentaTA + parseFloat(arrayProductos[j].total);
						}
						//Validar Producto Tarjetas electronicas
						if (arrayProductos[j].prodId == -3 || arrayProductos[j].prodId == "-3") {
							sumarTotalVentaTA = sumarTotalVentaTA + parseFloat(arrayProductos[j].total);
						}
						arrayObjProducts.push(objProduct);

						// ganancia
						ganancia += parseFloat(arrayProductos[j].total) - parseFloat(arrayProductos[j].costo);
						cost += parseFloat(arrayProductos[j].costo);

						if (firstSync) {//Validar que exista el producto
							var objectArrayP = arrayProductos[j];
							$scope.guardaProductoIfNotExist(objectArrayP);
						} else {
							//ToDo: Manejar caso cuando no sea la descarga inicial
						}
					}//for de productos

					console.log("Inicia proceso de guardar venta: " + arrayVentas[i].id);
					//Se procede a guardar las ventas
					var ventaNueva = {
						"id": arrayVentas[i].id,
						"idCajero": arrayVentas[i].cajero,
						"total": parseFloat(arrayVentas[i].total) + sumarTotalVentaTA,
						"tipoPago": arrayVentas[i].tipoPago,
						"fecha": arrayVentas[i].fecha_hora,
						"upload": true,
						"numIntentos": 0,
						"cambio": parseFloat(0),
						"pago": parseFloat(arrayVentas[i].total) + sumarTotalVentaTA,
						"ganancia": parseFloat(ganancia),
						"comision": arrayVentas[i].comision,
						"tieneOfertas": false,
						"idTransaccion": (arrayVentas[i].idTransaccion) ? arrayVentas[i].idTransaccion : 0,
						"idDevice": "",
						"nombreDevice": arrayVentas[i].alias,//Mobile
						"idShopper": 0,
						"idMecanicaLealtad": 0,
						"isVentaGanador": false,
						"noTeHagasGuey": "",
						"lectorId": (arrayVentas[i].idLector) ? arrayVentas[i].idLector : 0
					};
					//console.log("Array Objects",arrayObjProducts,JSON.stringify(arrayObjProducts),"tb_salidas_ventas_vm",ventaNueva,JSON.stringify(ventaNueva));
					var promiseGuardaVenta = $scope.guardaVenta(ventaNueva, arrayObjProducts);
					promisesVentas.push(promiseGuardaVenta);
				}
				Promise.all(promisesVentas).then(() => {
					defer.resolve("Ventas registradas correctamente.");
					$scope.sincTpvAppD00SaleBySaleFinish(versionVentas);
				}).catch((e) => {
					defer.reject("Error al registrar las ventas.");
				});
				return defer.promise;
			}

			$scope.sincTpvAppD00SaleBySale = function (arrayVentas, versionVentas) {
				var bndContinuar = true;
				for (var i = 0; i < arrayVentas.length; i++) {
					if (!arrayVentas[i].statusSync) {
						console.log("for... arrayVentas[i].statusSync:" + arrayVentas[i].statusSync, arrayVentas[i]);
						$scope.sincSaveSale(i, arrayVentas[i], arrayVentas, versionVentas);

						bndContinuar = false;
						break;
					}
				}
				if (bndContinuar)
					$scope.sincTpvAppD00SaleBySaleFinish(versionVentas);
			};

			/**
			 * Valida si un producto tiene existencia en cero.
			 * @author esuarez
			 */
			$scope.isProductoConExistenciaCero = function (existencia) {
				return existencia > 0 ? null : true;
			};

			$scope.sincSaveSale = function (index, arrayVentas, allVentas, versionVentas) {
				var uuid = device.uuid;
				var arrayProductos = [];
				if (arrayVentas.productos) {
					if (Array.isArray(arrayVentas.productos))//Verificar que sea array Productos
						arrayProductos = arrayVentas.productos;
					else
						arrayProductos = new Array(arrayVentas.productos);
				}

				var ganancia = 0;
				var cost = 0;
				var arrayObjProducts = [];
				var sumarTotalVentaTA = 0;
				for (var j = 0; j < arrayProductos.length; j++) {
					var objProduct = {};

					// objProduct.idVenta = arrayVentas.id;
					objProduct.idProd = arrayProductos[j].prodId;
					objProduct.PrecioVenta = parseFloat(arrayProductos[j].precio);
					objProduct.total = parseFloat(arrayProductos[j].total);
					objProduct.PrecioCompra = parseFloat(arrayProductos[j].costo);
					objProduct.gananciaNeta = parseFloat(arrayProductos[j].total) - parseFloat(arrayProductos[j].costo);
					objProduct.descuento = arrayProductos[j].descuento;
					objProduct.subtotal = parseFloat(arrayProductos[j].subtotal);
					objProduct.idOferta = arrayProductos[j].idOferta;
					// objProduct.piezas = parseFloat(arrayProductos[j].piezas);
					objProduct.nombre = arrayProductos[j].nombre;

					objProduct.cantidad = parseFloat(arrayProductos[j].piezas);
					// objProduct.idSalidaGranel
					// objProduct.productoExistencia
					// objProduct.rotacion
					// objProduct.totalComisionTarjeta
					// objProduct.idOdp
					// objProduct.numOfertas
					// objProduct.reembolsoTotal
					// objProduct.numeroReembolso
					// objProduct.fraudeId
					// objProduct.idPaquete
					// var bulk = false;
					// if(arrayProductos[j].salidaG == true || arrayProductos[j].salidaG == "true" || arrayProductos[j].salidaG == 1 || arrayProductos[j].salidaG == "1")
					// 		bulk = true;
					// objProduct.bulk = bulk;

					// objProduct.barcode = arrayProductos[j].upc;
					// objProduct.description = arrayProductos[j].descripcion;

					//Validar Producto de Recarga
					if (arrayProductos[j].prodId == -1 || arrayProductos[j].prodId == "-1") {
						sumarTotalVentaTA = sumarTotalVentaTA + parseFloat(arrayProductos[j].total);
						// objProduct.barcode = "999"+"0"/*Por que no se conoce su Carrier*/+"1"/*1 Es ID de Recarga*/+("000" + parseInt(arrayProductos[j].total)).slice (-4);
						// objProduct.barcode = "999"+"0"/*Por que no se conoce su Carrier*/+"1"/*1 Es ID de Recarga*/+("000" + parseInt(arrayProductos[j].total)).slice (-4);
					}
					//Validar Producto de Pago de servicio
					if (arrayProductos[j].prodId == -2 || arrayProductos[j].prodId == "-2") {
						sumarTotalVentaTA = sumarTotalVentaTA + parseFloat(arrayProductos[j].total);
						// objProduct.barcode = "989"+"0"/*Por que no se conoce su el pago de servicio*/+"2"/*2 Es ID de Servicio*/+("000" + parseInt(arrayProductos[j].total)).slice (-4);
					}
					//Validar Producto Tarjetas electronicas
					if (arrayProductos[j].prodId == -3 || arrayProductos[j].prodId == "-3") {
						sumarTotalVentaTA = sumarTotalVentaTA + parseFloat(arrayProductos[j].total);
						// objProduct.barcode = "999"+"0"/*Por que no se conoce el SKU*/+"3"/*3 Es de Tarjetas Electronicas*/+("000" + parseInt(arrayProductos[j].total)).slice (-4);
					}

					arrayObjProducts.push(objProduct);

					// ganancia
					ganancia += parseFloat(arrayProductos[j].total) - parseFloat(arrayProductos[j].costo);
					cost += parseFloat(arrayProductos[j].costo);

					// update stock
					console.log("$scope.ultimaVersionVentas", $scope.ultimaVersionVentas);
					if ($scope.ultimaVersionVentas != 0 && $scope.ultimaVersionVentas != -1) {

						var functionSaveProduct = function (nuevoProducto) {
							console.log("nuevoProducto", nuevoProducto);

							var productoNuevo = {};
							productoNuevo.idUnidadDeMedida = 10000;
							productoNuevo.cantidad = 0;
							productoNuevo.idSubcategoria = 10000;
							productoNuevo.isAgranel = false;
							productoNuevo.idFabricante = "77";
							productoNuevo.isMultiprod = false;
							productoNuevo.forzarPrecio = false;
							productoNuevo.id = nuevoProducto.prodId + "";
							productoNuevo.nombre = nuevoProducto.nombre;
							productoNuevo.descripcion = nuevoProducto.descripcion;
							productoNuevo.pathSmallBitmap = "productos/" + nuevoProducto.upc + ".png";
							productoNuevo.codigoBarras = nuevoProducto.upc;
							productoNuevo.precioCompra = nuevoProducto.costo;
							productoNuevo.precioVenta = nuevoProducto.precio;
							productoNuevo.idDistribuidorExterno = 0;
							productoNuevo.idDistribuidorVM = "";
							productoNuevo.existenciaMinima = 0;
							productoNuevo.existenciaOptima = 0;
							productoNuevo.numProdExistencia = nuevoProducto.existencia;
							productoNuevo.productoEnCero = $scope.isProductoConExistenciaCero(nuevoProducto.existencia);
							productoNuevo.rotacion = 0;
							productoNuevo.favorito = false;

							console.log("productoNuevo", productoNuevo);
							factoryDownload.service4(productoNuevo.pathSmallBitmap);
							var functionSuccess = function () {
								console.log("Se guardo nuevo producto");
								//if(newProduct.isAgranel == true || newProduct.isAgranel == "true"){
								if (productoNuevo.isAgranel == true || productoNuevo.isAgranel == "true") {
									$rootScope.getBulkProductsFromInventory();
									if (!$scope.$$phase) $scope.$apply();// try{$scope.$apply();}catch(err){}
								}
							}
							dbSql.insertOrReplaceRow("tb_inventario", productoNuevo, functionSuccess);
						};
						if ($scope.firstSynced) {
							var objectArrayP = arrayProductos[j];
							var functionSuccessConsultInventario = function (tx, rs) {
								if (!rs.rows.length > 0) {
									functionSaveProduct(objectArrayP);
								}
								else {
									console.log("SyncVentas Producto", rs.rows);
								}
							}
							if (objectArrayP.prodId != "-1" && objectArrayP.prodId != "-2" && objectArrayP.prodId != "-3" && objectArrayP.existencia != null) {
								var arrayColumns = ["*"];
								var condition = " id = ?";
								var arrayData = [objectArrayP.prodId];
								dbSql.selectRows("tb_inventario", arrayColumns, condition, arrayData, functionSuccessConsultInventario);
							}
						}
						else {

							if (arrayProductos[j].existencia != null) {
								var objectArrayP = arrayProductos[j];
								console.log("objectArrayP", objectArrayP);
								var funcitonSuccess = function (s, a) {
									if (a.rowsAffected > 0) {
										console.log("Se actualizo el stock al sincronizar la venta");
									} else {
										if (objectArrayP.prodId != "-1" && objectArrayP.prodId != "-2" && objectArrayP.prodId != "-3") {
											console.log("No se encontro el producto objectArrayP:", objectArrayP);
											functionSaveProduct(objectArrayP);
										}
									}
								};

								// Verifica si el producto tiene existencia cero.
								var productoEnCero = $scope.isProductoConExistenciaCero(Number(arrayProductos[j].existencia));
								//console.log('productoEnCero', productoEnCero);
								var arrayDataUpdate = [arrayProductos[j].existencia, arrayProductos[j].existencia, productoEnCero, String(arrayProductos[j].upc)];
								dbSql.makeInDB("update tb_inventario set numProdExistencia = (CASE WHEN ? > 0 THEN ? ELSE 0 END), productoEnCero = ? WHERE codigoBarras = ?",
									arrayDataUpdate,
									funcitonSuccess,
									function () {
										var arrayDataUpdate = [parseFloat(arrayProductos[j].piezas), parseFloat(arrayProductos[j].piezas), parseFloat(arrayProductos[j].piezas), arrayProductos[j].upc];
										console.log("Se cambiara el stock del inventario con los siguientes parametros: ", arrayProductos[j].upc, parseFloat(arrayProductos[j].piezas), arrayProductos[j].upc);
										dbSql.makeInDB("update tb_inventario set numProdExistencia = (CASE WHEN numProdExistencia > 0 and ?<= numProdExistencia THEN (numProdExistencia - ?) ELSE 0 END), productoEnCero = (CASE WHEN numProdExistencia > 0 and ? < numProdExistencia THEN null ELSE 'true' END) WHERE codigoBarras = ?", arrayDataUpdate, function () { console.log("Se actualizo el stock al sincronizar la venta") }, function () { console.log("Error al actualizar el stock al sincronizar la venta") });
									});
							} else {
								var arrayDataUpdate = [parseFloat(arrayProductos[j].piezas), parseFloat(arrayProductos[j].piezas), parseFloat(arrayProductos[j].piezas), arrayProductos[j].upc];
								console.log("Se cambiara el stock del inventario con los siguientes parametros: ", arrayProductos[j].upc, parseFloat(arrayProductos[j].piezas), arrayProductos[j].upc);
								dbSql.makeInDB("update tb_inventario set numProdExistencia = (CASE WHEN numProdExistencia > 0 and ?<= numProdExistencia THEN (numProdExistencia - ?) ELSE 0 END), productoEnCero = (CASE WHEN numProdExistencia > 0 and ?< numProdExistencia THEN null ELSE 'true' END) WHERE codigoBarras = ?", arrayDataUpdate, function () { console.log("Se actualizo el stock al sincronizar la venta") }, function () { console.log("Error al actualizar el stock al sincronizar la venta") });
							}
						}
					}
				}

				var ventaNueva = {
					"id": arrayVentas.id,
					"idCajero": arrayVentas.cajero,
					"total": parseFloat(arrayVentas.total) + sumarTotalVentaTA,
					"tipoPago": arrayVentas.tipoPago,
					"fecha": arrayVentas.fecha_hora,
					"upload": true,
					"numIntentos": 0,
					"cambio": parseFloat(0),
					"pago": parseFloat(arrayVentas.total) + sumarTotalVentaTA,
					"ganancia": parseFloat(ganancia),
					"comision": arrayVentas.comision,
					"tieneOfertas": false,
					"idTransaccion": (arrayVentas.idTransaccion) ? arrayVentas.idTransaccion : 0,
					"idDevice": "",
					"nombreDevice": arrayVentas.alias,//Mobile
					"idShopper": 0,
					"idMecanicaLealtad": 0,
					"isVentaGanador": false,
					"noTeHagasGuey": "",
					"lectorId": (arrayVentas.idLector) ? arrayVentas.idLector : 0
				};
				console.log("Array Objects", arrayObjProducts, JSON.stringify(arrayObjProducts), "tb_salidas_ventas_vm", ventaNueva, JSON.stringify(ventaNueva));
				var fSuccess = function (tx, rs) {
					console.log("Syncronize Sale SUCCESS ......", arrayVentas, ventaNueva);
					for (var key in arrayObjProducts) {
						if (!arrayObjProducts.hasOwnProperty(key)) continue;
						// arrayObjProducts[key]["idVenta"] = rs.insertId;
						arrayObjProducts[key]["idVenta"] = ventaNueva.id;
					}
					console.log("Modificados arrayObjProducts...", arrayObjProducts);
					var funcSucc = function () {
						allVentas[index].statusSync = "finished";
						console.log("Finalizo insercion de producto por tienda", ventaNueva, arrayObjProducts);
						$scope.sincTpvAppD00SaleBySale(allVentas, versionVentas);
					}
					dbSql.insertArrayRows("tb_salidas_detalle_ventas_vm", arrayObjProducts, funcSucc);
				}

				dbSql.insertRow("tb_salidas_ventas_vm", ventaNueva, fSuccess);
			};

			$scope.sincTpvAppD00SaleBySaleFinish = function (versionVentas) {
				var fSuccess = function () {
					console.log("TERMINA PROCESO DE SINCRONIZACION DE VENTAS");

					if ($scope.deferredSync)
						$scope.deferredSync.resolve("syncSalesInventory activado");

					startInitSynced = false;
					$scope.downloadSalesInventory();

					$scope.saveLastDatesynchronized();
					if (!$rootScope.isActiveProcesos) {
						if ($('#modalLoading').hasClass("in")) {
							console.log("Se va a cerrar la capa gris por 5810");
							$('#modalLoading').modal('hide');
							$scope.refreshViewToFinishSyncronation();
						}
					}
				}
				datasTest = {
					sincVersionVentas: versionVentas
				};
				dbSql.updateRows("VersionInformation", datasTest, [], [], fSuccess);
			};

			$scope.sincTpvAppD00InventaryByInventary = function (arrayInventario, versionInventario, ventasSync) {
				var bndContinuar = true;
				for (var i = 0; i < arrayInventario.length; i++) {
					if (!arrayInventario[i].statusSync) {
						console.log("for... arrayInventario[i].statusSync:" + arrayInventario[i].statusSync, arrayInventario[i]);
						$scope.sincSaveInventary(i, arrayInventario[i], arrayInventario, versionInventario, ventasSync);
						bndContinuar = false;
						break;
					}
				}
				if (bndContinuar) {
					$scope.sincTpvAppD00InventaryByInventaryFinish(versionInventario, ventasSync);
				}
			};

			$scope.sincSaveInventary = function (index, arrayInventario, allInventario, versionInventario, ventasSync) {
				console.log("Function sincSaveInventary....");
				var result = false;
				var objProduct = arrayInventario;
				if (objProduct instanceof Object != false) {
					console.log("objProduct:", objProduct, arrayInventario, arrayInventario.object);

					var functionNotExist = function () {
						console.log("functionNotExist Inventario......... index", index, " arrayInventario: ", arrayInventario, JSON.stringify(arrayInventario));
						var objProd = {};
						objProd.id = objProduct.id + "";
						objProd.nombre = objProduct.nombre;
						objProd.descripcion = objProduct.descripcion;
						objProd.idUnidadDeMedida = objProduct.idUnidadDeMedida;
						objProd.cantidad = objProduct.cantidad;
						objProd.idSubcategoria = objProduct.idSubcategoria;
						objProd.idFabricante = objProduct.idFabricante;
						objProd.pathSmallBitmap = (objProduct.imagePath ? objProduct.imagePath : "productos/" + objProduct.codigoDeBarras + ".png");
						objProd.codigoBarras = objProduct.codigoDeBarras;
						objProd.precioCompra = objProduct.precioCompra;
						objProd.precioVenta = objProduct.precioVenta;
						objProd.isAgranel = objProduct.isAgranel;
						objProd.idDistribuidorExterno = objProduct.idDistribuidorExterno;
						objProd.idDistribuidorVM = objProduct.idDistribuidorVM;
						objProd.existenciaMinima = 0;
						objProd.existenciaOptima = 0;
						objProd.numProdExistencia = (parseFloat(objProduct.numProdExistencia) > 0) ? objProduct.numProdExistencia : 0;
						objProd.productoEnCero = $scope.isProductoConExistenciaCero(objProduct.numProdExistencia);
						objProd.rotacion = objProduct.rotacion;
						objProd.favorito = (objProduct.isFavorito ? objProduct.isFavorito : false);
						objProd.isMultiprod = false;
						objProd.forzarPrecio = false;
						console.log("Syncronize Inventario SUCCESS ......", objProd);
						var fSuccess = function (tx, rs) {
							factoryDownload.service4(objProd.pathSmallBitmap, [], null, objProd.codigoBarras);
							console.log("synchronize inventory TPV: ", objProd, JSON.stringify(objProd));
							allInventario[index].statusSync = "finished";
							$scope.sincTpvAppD00InventaryByInventary(allInventario, versionInventario, ventasSync);
						};
						dbSql.insertRow("tb_inventario", objProd, fSuccess);
					};
					var functionExist = function (tx, rs) {
						console.log("Exite el producto Inventario ID: " + objProduct.id);
						let isEnInventario = (objProduct.isEnInventario == false || objProduct.isEnInventario == 'false') ? false : true;

						if (isEnInventario) {
							var objProd = {};
							objProd.id = objProduct.id + "";
							objProd.nombre = objProduct.nombre;
							objProd.descripcion = objProduct.descripcion;
							objProd.idUnidadDeMedida = objProduct.idUnidadDeMedida;
							objProd.cantidad = objProduct.cantidad;
							objProd.idSubcategoria = objProduct.idSubcategoria;
							objProd.idFabricante = objProduct.idFabricante;
							objProd.pathSmallBitmap = (objProduct.imagePath ? objProduct.imagePath : "productos/" + objProduct.codigoDeBarras + ".png");
							objProd.codigoBarras = objProduct.codigoDeBarras;
							objProd.precioCompra = objProduct.precioCompra;
							objProd.precioVenta = objProduct.precioVenta;
							objProd.isAgranel = objProduct.isAgranel;
							objProd.idDistribuidorVM = objProduct.idDistribuidorVM;
							objProd.numProdExistencia = (parseFloat(objProduct.numProdExistencia) > 0) ? objProduct.numProdExistencia : 0;
							objProd.productoEnCero = $scope.isProductoConExistenciaCero(objProduct.numProdExistencia);
							objProd.rotacion = objProduct.rotacion;
							if (objProduct.isFavorito !== undefined) {
								objProd.favorito = (objProduct.isFavorito ? objProduct.isFavorito : false);
							}
							console.log("Update inventory Sincronice: ", objProd, JSON.stringify(objProd));
							var arrayCondition = ["id = ? or codigoBarras = ?"];
							var arrayDataCondition = [objProduct.id, objProduct.codigoDeBarras];
							var fSuccess = function (tx, rs) {
								factoryDownload.service4(objProd.pathSmallBitmap, [], null, objProd.codigoBarras);
								console.log("Syncronize Update Inventario PRODUCTO SUCCESS ......");
								allInventario[index].statusSync = "finished";
								$scope.sincTpvAppD00InventaryByInventary(allInventario, versionInventario, ventasSync);
							};
							dbSql.updateRows("tb_inventario", objProd, arrayCondition, arrayDataCondition, fSuccess);
						} else {
							console.log("Entro en el ELSE para ELIMINAR EL PRODUCTO");
							var functionSuccess = function () {
								console.log("Se sincronizo una baja!!!")
								allInventario[index].statusSync = "finished";
								$scope.sincTpvAppD00InventaryByInventary(allInventario, versionInventario, ventasSync);
							};
							dbSql.deleteRow("tb_inventario", " codigoBarras=? ", [objProduct.codigoDeBarras], functionSuccess);
						}
					};
					$scope.checkIfExistProduct(objProduct.id, objProduct.codigoDeBarras, functionNotExist, functionExist);

				} else {//Es un objeto FIN IF
					alert("No es Un OBJETO: " + JSON.stringify(objProduct));
					allInventario[index].statusSync = "finished";
					$scope.sincTpvAppD00InventaryByInventary(allInventario, versionInventario, ventasSync);
				}
			};

			/*Download images cada cierto tiempo*/
			$scope.searchImagesByDate = function () {
				var deferred = $q.defer();
				// console.log("Buscando imagenes por fecha .......");
				if ($rootScope.networkStatusConnection) {
					if (dbSql != null) {
						var arrayColumns = ["lastNumberDownloadImages, lastDownloadImages"];
						var condition = "";
						var arrayData = [];
						var functionSuccess = function (tx, rs) {
							if (rs.rows.length > 0) {
								// rs.rows.item(i);
								var date = new Date();
								var fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate());
								if ($scope.restaFechas(rs.rows.item(0).lastDownloadImages, fecha) > 14) {
									$scope.seachRangeProductForDownloadImages(rs.rows.item(0).lastNumberDownloadImages);
								}
								console.log("Proceso Grupal Carga de imagenes exitoso");
								deferred.resolve("Carga de imagenes exitoso");
							} else {
								// Guardar fecha inicial para descargar las imagenes cada 15 dias.
								var date = new Date();
								var fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate());
								var dataDate = {
									lastDownloadImages: fecha,
									lastNumberDownloadImages: 0
								};

								dbSql.insertRow("dateSynchronization", dataDate, function () {
									console.log("inserto fecha inicial de descarga de imagenes");
									console.log("Proceso Grupal Carga de imagenes exitoso");
									deferred.resolve("Carga de imagenes exitoso");
								},
									function (err) {
										deferred.reject(err);
									});
							}
						};
						functionError = function (err) {
							deferred.reject(err);
						}
						dbSql.selectRows("dateSynchronization", arrayColumns, condition, arrayData, functionSuccess, functionError);
					}
				} else {
					console.log("SIN INTERNET");
					deferred.reject("No hay internet para descargar imagenes");
				}
				return deferred.promise;
			}
			// Función para calcular los días transcurridos entre dos fechas
			$scope.restaFechas = function (f1, f2) {
				var aFecha1 = f1.split('-');
				var aFecha2 = f2.split('-');
				var fFecha1 = Date.UTC(aFecha1[0], aFecha1[1] - 1, aFecha1[2]);
				var fFecha2 = Date.UTC(aFecha2[0], aFecha2[1] - 1, aFecha2[2]);
				var dif = fFecha2 - fFecha1;
				var dias = Math.floor(dif / (1000 * 60 * 60 * 24));
				return dias;
			}

			/*buscar rango de productos para descargar Imagen*/
			$scope.seachRangeProductForDownloadImages = function (localLastNumberDownloadImages) {
				console.log("$scope.seachRangeProductForDownloadImages - localLastNumberDownloadImages:", localLastNumberDownloadImages);
				var functionSearchImageInventory = function (tx, rs) {
					console.log("searchUmagesByDate rs.rows.length", rs.rows.length);
					if (rs.rows.length > 0) {
						for (var i = 0; i < rs.rows.length; i++) {
							factoryDownload.service4(rs.rows.item(i).smallImagePath);
						}
						if (rs.rows.length < 15) {
							console.log("Es menor a 15 la longitud de lo que trae el query");
							var date = new Date();
							var fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate());
							var dataDate = {
								lastDownloadImages: fecha,
								lastNumberDownloadImages: 0
							};
							dbSql.updateRows("dateSynchronization", dataDate, [], [], function () {
								console.log("inserto fecha ultima de descarga de imagenes por fecha");
							});
						} else {
							console.log("No es menor de 15");
							localLastNumberDownloadImages += 15;
							var dataDate = {
								lastNumberDownloadImages: localLastNumberDownloadImages
							};
							dbSql.updateRows("dateSynchronization", dataDate, [], [], function () {
								console.log("Update del ultimo numero de descarga de imagenes por fecha", dataDate.lastNumberDownloadImages);
							});
							setTimeout(function () {
								if ($rootScope.networkStatusConnection) {
									$scope.seachRangeProductForDownloadImages(localLastNumberDownloadImages);
								}
							}, 30000);
						}
					} else {
						console.log("Es 0 la longitud de lo que trae el query");
						var date = new Date();
						var fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate());
						var dataDate = {
							lastDownloadImages: fecha,
							lastNumberDownloadImages: 0
						};
						dbSql.updateRows("dateSynchronization", dataDate, [], [], function () {
							console.log("inserto fecha ultima de descarga de imagenes por fecha");
						});
					}
				};
				dbSql.selectRows("tb_inventario", ["*"], "1 = 1 LIMIT 15 OFFSET " + localLastNumberDownloadImages, [], functionSearchImageInventory);
			}

			//Validar Fecha sincronizada
			$rootScope.getFechaSynchronized = function (dateSync) {
				if (dateSync && dateSync.length >= 19) {
					var date = new Date();
					var fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate());
					var diasDif = $scope.restaFechas(dateSync.substring(0, 10), fecha);

					switch (diasDif) {
						case 0:
							return "Hoy a las " + dateSync.substring(11, 19);

						case 1:
							return "Ayer a las " + dateSync.substring(11, 19);

						default:
							return dateSync;
					}

				} else {
					return "";
				}
			}




			$scope.checkIfExistProduct = function (ID, barcode, functionNotExist, funcitonExist) {
				var arrayColumns = ["*"];
				var condition = " id = ? or codigoBarras = ? ";
				var arrayData = [ID, barcode];
				var functionSuccess = function (tx, rs) {
					if (rs.rows.length > 0) {
						funcitonExist();
					} else {
						functionNotExist();
					}
				};
				dbSql.selectRows("tb_inventario", arrayColumns, condition, arrayData, functionSuccess);
			};

			$scope.sincTpvAppD00InventaryByInventaryFinish = function (versionInventario, ventasSync) {
				console.log("Entro a la funcion funal Inventario FINALIZOOOOOOO FOR DE INVENTARIO");
				var fSuccess = function () {
					console.log("FINALIZOOOOOOO FOR DE INVENTARIO");
					if ($scope.deferredSync)
						$scope.deferredSync.resolve("syncSalesInventory activado");
					//Reload Page
					console.log("Ejecutar funcion ReloadPage");
					factoryDownload.service5();
					/*Preparar variables para ventasSync*/
					if (ventasSync.ventas) {//Verificar que venga la Variable
						var arrayVentas = null;
						if (Array.isArray(ventasSync.ventas))//Verificar que sea array
							arrayVentas = ventasSync.ventas;
						else
							arrayVentas = new Array(ventasSync.ventas);

						$scope.sincTpvAppD00SaleBySale(arrayVentas, parseInt(ventasSync.versionVentas));
					} else {
						console.log("TERMINA SINCRONIZACION DE INVENTARIO, SIN VENTAS");
						if ($('#modalLoading').hasClass("in")) {
							console.log("Se va a cerrar la capa gris por 6222");
							$('#modalLoading').modal('hide');
							$scope.refreshViewToFinishSyncronation();
						}
						startInitSynced = false;
						$scope.downloadSalesInventory();
					}
				}
				datasTest = {
					sincVersionInventarios: versionInventario
				};
				dbSql.updateRows("VersionInformation", datasTest, [], [], fSuccess);
			};

			//Guardar ultimo dia de sinrconizacion  con la TPV
			$scope.saveLastDatesynchronized = function () {
				var date = new Date();
				var fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate()) + " " + twoDigitNumber(date.getHours()) + ":" + twoDigitNumber(date.getMinutes()) + ":" + twoDigitNumber(date.getSeconds());
				var dataDate = {
					lastSynchronizedTPV: fecha
				};
				$rootScope.lastDateSynchronized = dataDate.lastSynchronizedTPV;
				if (!$rootScope.$$phase) $rootScope.$apply();
				dbSql.updateRows("dateSynchronization", dataDate, [], [], function () {
					console.log("inserto fecha ultima sincronización");
					if ($scope.deferredSync)
						$scope.deferredSync.resolve("Syncronizacion Terminada");
				});
				//Ocultar icono de descarga
				if (!$rootScope.isActiveProcesos) {
					if ($('#modalLoading').hasClass("in")) {
						console.log("Se va a cerrar la capa gris por 6253");
						$('#modalLoading').modal('hide');
						$scope.refreshViewToFinishSyncronation();
					}
				}
				synced = false;
				// if(firstSynced)
				// 	firstSynced = false;
			};
			//Guardar ultimo dia de sinrconizacion  de las ventas
			$scope.saveLastDateSendSales = function () {
				var date = new Date();
				var fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate()) + " " + twoDigitNumber(date.getHours()) + ":" + twoDigitNumber(date.getMinutes()) + ":" + twoDigitNumber(date.getSeconds());
				var dataDate = {
					lastSendInfarmationSales: fecha
				};
				dbSql.updateRows("dateSynchronization", dataDate, [], [], function () {
					console.log("inserto fecha ultima sincronización Ventas");
				});
			};
			//Guardar ultimo dia de sinrconizacion  del inventario
			$scope.saveLastDateSendInventory = function () {
				var date = new Date();
				var fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate()) + " " + twoDigitNumber(date.getHours()) + ":" + twoDigitNumber(date.getMinutes()) + ":" + twoDigitNumber(date.getSeconds());
				var dataDate = {
					lastSendInfarmationInventory: fecha
				};
				dbSql.updateRows("dateSynchronization", dataDate, [], [], function () {
					console.log("inserto fecha ultima sincronización Inventario");
				});
			};

			$scope.sales = "/sales";
			$scope.login = "/";

			/* Inicializar dirección con "/" ya que si se inicializa vacía ""
			occurre el error del navbar en pantalla de registro. */
			$rootScope.direccion = "/";

			$scope.search_sales = false;
			$scope.resgistro = false;
			$rootScope.flagnav = false;
			// $scope.mb = false;
			$rootScope.cargando = false;

			//Guarda los saldos de la tienda
			$rootScope.saldoBE = 0;
			$rootScope.saldoCO = 0;
			//Guarda datos del Usuario
			$rootScope.nombreMacario = "";
			$rootScope.usu = "";
			$rootScope.imagenPerfil = localStorage.getItem("imagenPerfil");;
			// $rootScope.keyGoogleMaps = mapService.key;
			$rootScope.aliasDispositivoMacario = "";
			$rootScope.lastDateSynchronized = "";


			//Función para regresar el titulo del header
			$scope.getTitleHeader = function () {
				switch ($location.path()) {
					case '/recargaTA':
						return "Tiempo aire";
						break;
					case '/tarjetas-electronicas':
						return "Tarjetas electrónicas";
						break;
					case '/pagoServicio':
						return "Pago de servicios";
						break;
					case '/shareApp':
						return "Compartir código";
						break;
					case '/pedidos':
						return "Pedidos";
						break;
					default:
						break;
				}
			}

			/*Descargar el catalogo de TE  */
			$scope.descargaCatTE = function (versionTE) {
				var deferred = $q.defer();
				var updateTEcatalog = function (snapshot) {
					if (snapshot.exists()) {
						var insertCatalog = function () {
							var objectCatalog = Object.keys(snapshot.val());

							var functionSuccess = function (tx, rs) {
								if (rs.rowsAffected > 0) {
									console.log("$scope.downloadCatalogs", "Versión Catalogos TE Actualizada");
								}
							};

							objectCatalog.forEach(function (item) {
								var objRole = {
									'carrier': snapshot.child(item).val().carrier,
									'Comision': snapshot.child(item).val().comision,
									'Costo': snapshot.child(item).val().costo,
									'Descripcion': snapshot.child(item).val().descripcion,
									'SKU': snapshot.child(item).val().sku,
									'Type': snapshot.child(item).val().tipo,
									'responsable': snapshot.child(item).val().responsable,
									'canje': snapshot.child(item).val().canje,
									'vigencia': snapshot.child(item).val().vigencia,
									'correo': snapshot.child(item).val().correo,
									'telefonoDistribuidorMx': snapshot.child(item).val().telefonoDistribuidorMx,
									'upc': snapshot.child(item).val().upc
								};
								dbSql.insertOrReplaceRow("tb_tarjetas_electronicas", objRole, functionSuccess);
							});
							localStorage.setItem("versionTE", versionTE);
							deferred.resolve("Actualización de catalogo TE exitosa");
						};
						dbSql.makeInDB("DELETE FROM tb_tarjetas_electronicas;", [], insertCatalog, null);
					}
				};
				var refVersionTE = firebase.database().ref("catalogos/" + idAppMovil + "/TE");
				refVersionTE.once("value", updateTEcatalog);
				return deferred.promise;
			};

			$scope.getCatalogTE = function () {
				var deferred = $q.defer();

				$rootScope.carte_electronic = [];

				var functionGetCatalogoTE = function () {
					if (dbSql != null) {
						var arrayColumns = ["*"];
						var condition = "";
						var arrayData = [];
						var functionSuccess = function (tx, rs) {
							for (var i = 0; i < rs.rows.length; i++) {
								$rootScope.carte_electronic.push(rs.rows.item(i));
							}
							if (!$rootScope.$$phase) $rootScope.$apply();
							deferred.resolve("Carga de catalogo de TE exitoso");
						}

						var functionError = function (err) {
							deferred.reject(err);
						}
						dbSql.selectRows("tb_tarjetas_electronicas", arrayColumns, condition, arrayData, functionSuccess, functionError);
					}
				}

				//VERSION CATALOGO TARJETAS ELECTRÓNICAS				
				let localVersionTE = parseFloat(localStorage.getItem("versionTE"));
				if ((localVersionTE === null || !localVersionTE) && $scope.configuracionesGlobales && $scope.configuracionesGlobales.versionTE) {
					$scope.descargaCatTE($scope.configuracionesGlobales.versionTE).then(
						function (resutl) {
							functionGetCatalogoTE();
						}
					).catch(function (err) {
						console.error(err);
						deferred.reject(err);
					});
				} else if ($scope.configuracionesGlobales && $scope.configuracionesGlobales.versionTE && localVersionTE) {
					if (localVersionTE != $scope.configuracionesGlobales.versionTE) {
						$scope.descargaCatTE($scope.configuracionesGlobales.versionTE).then(
							function (resutl) {
								functionGetCatalogoTE();
							}
						).catch(function (err) {
							console.error(err);
							deferred.reject(err);
						});
					} else {
						functionGetCatalogoTE();
					}
				} else {
					functionGetCatalogoTE();
				}

				return deferred.promise;
			}

			/*
			* Cerrar Menu
			*/
			$scope.closeMenu = function () {
				menuPrincipal._openMenu();
			};

			/**
			 *	Cerrar Sesión
			 **/
			$scope.closeSession = function () {
				/*Cambiar bandera de session SQLite*/
				console.warn(".: closeSession");
				datasTest = {
					openSession: false,
				};
				var arrayCondition = ["openSession = ?"];
				var arrayDataCondition = [true];
				dbSql.updateRows("tb_tiendas_usuario", datasTest, arrayCondition, arrayDataCondition, function () {
					if (infoService.usuarioCajero != null) {
						//SESSION - CERRAR SESSION EN FIREBASE
						UsuariosService.setFirebase(firebase);
						UsuariosService.changeSessiones();
					}
					delete $rootScope.urlDiscard;
					delete $rootScope.action;

					startSaveSession = 0;
					$location.path("/registro");
					navigator.app.exitApp();
				});
				// $scope.$apply();
			}

			/**
			* Descarga de catálogos manual
			**/
			$scope.downloadCatalogs = function (timeOut = 0, initCatalogs = false) {
				setTimeout(function () {
					$(".download_text").html("Descarga catálogos");
					$('#modalLoading').modal('show');
					console.log("Capa gris: Actualizar catálogos");

					var failFunction = function (msg) {
						if (!$rootScope.isActiveProcesos) {
							console.log("Esconde capa en downloadCatalogs");
							if (!errorDescargaInventario) {
								console.log("Se va a cerrar la capa gris por 6480");
								$('#modalLoading').modal('hide');
							}
						}
						if (!initCatalogs) {
							if (msg)
								alert("Error: " + msg);
							else
								alert("Ha ocurrido un error, por favor inténtalo más tarde");
						}
					};
					var fSuccess = function (transaccionEncripter) {

						var successTransaction = function (objService) {

							var transactionSuccess = function (response) {
								if (!errorDescargaInventario) {
									console.log("Se va a cerrar la capa gris por 6497");
									$('#modalLoading').modal('hide');
								}
								console.log("DescargaCatalogos", response);

								DownloadCatalogosAutomatica(updateCatalogs(JSON.parse(response).catalogos), initCatalogs);
							};

							if (objService.error && objService.error != "false") {
								if (objService.idError == 0) {
									failFunction(objService.msg);
								} else {
									failFunction("¡Error " + objService.idError + "! " + objService.msg);
								}
							} else {
								desencriptarThread(objService.msg, transactionSuccess, failFunction, null, null, keytransaction);
							}

							if (initCatalogs)
								$scope.downloadCatalogs((60 * 1000 * 120), true);
						}

						var request = {
							"transaccion": transaccionEncripter
						};
						console.log("descarga de catalogos", JSON.stringify(request));
						servicioPOSTDescargaCatalogos(JSON.stringify(request), successTransaction, failFunction, 'Descarga de catalogos');
					};

					var successVersion = function (tx, rs) {
						var version = rs.rows.item(0).versionCatalogos;
						var transaccion = {
							"userMovil": parseInt(idTienda),
							"idDisp": String(infoService.macAddress),
							"idUsuarioOrigen": parseInt(infoService.idUsuarioOrigen),
							"cont": version,
							"type": "CVM",
							"cifrado": true
						};
						console.log("DownloadCatalogs", JSON.stringify(transaccion));
						encriptarThread(JSON.stringify(transaccion), fSuccess, failFunction, null, null, keytransaction);
					};
					if (inicioCatalogos == 2) {
						dbSql.makeInDB('select versionCatalogos from VersionInformation;', null, successVersion);
					} else {
						failFunction();
					}
				}, timeOut);
			}

			/**
			* Descarga de catálogos automatica
			**/
			$scope.descargaCatalogosAutomatica = function (querysJson) {
				$('#modalLoadingPreciosObligados').modal('hide');
				if (querysJson == "null") {
					// showMessage("Ha ocurrido un error, favor de revisar su conexión a internet",2000);
					if ($scope.bndShowMessageCatalog) {
						$scope.bndShowMessageCatalog = false;
						showMessage("No se obtuvieron cambios en la descarga de catálogos.", 2000);
					}
				}
				else {
					var querys = JSON.parse(querysJson);
					for (var i = 0; i < querys.length; i++) {
						if (i == (querys.length - 1)) {
							dbSql.makeInDB("update VersionInformation set versionCatalogos = '" + querys[i] + "';", null, null);
						} else {
							var query = querys[i];
							if (query.indexOf("NADA_VM") == -1)
								dbSql.makeInDB(query, null, null);
						}
					}
					if ($scope.bndShowMessageCatalog) {
						$scope.bndShowMessageCatalog = false;
						showMessage("Catálogos Actualizados", 2000);
					}
				}
			}


			//Vibrar
			$scope.vibratePhone = function () {
				navigator.vibrate(50);
			}

			//Function focus next Id
			$scope.positionId = function (id) {
				console.log("positionId");
				var obj = $("#" + id);
				console.log("obj", obj);
				obj.focus();
			}

			$scope.phoneNumberCallMe = "";
			$scope.answer_CallMe = "";

			//Call me
			$scope.modal_callme = function () {
				$rootScope.blockBackkeyDown = true;
				$rootScope.blockBackkeyDownAccion = 1;
				$("#phoneNumberCallMe").val("");
				var changeValue = function (valNum) {
					if (valNum) {
						$("#phoneNumberCallMe").val(valNum.substring(valNum.length - 10, valNum.length));
					}
				};
				getPhoneNumber(changeValue);

				$('#chat-modal').modal('show').on('hidden.bs.modal', function () {
					$rootScope.blockBackkeyDown = false;
				});
			}

			$scope.modal_callmeHide = function () {
				$scope.phoneNumberCallMe = "";
				$('#chat-modal').modal('hide');
			}
			$scope.modal_answer = function () {
				//$("#mp-pusher").removeAttr( 'style' );

				$rootScope.blockBackkeyDown = true;
				$('#answer-modal').modal('show').on('hidden.bs.modal', function () {
					$rootScope.blockBackkeyDown = false;
				});
			}
			$scope.modal_answerHide = function () {
				$('#answer-modal').modal('hide');
			}

			$scope.send_callme = function () {

				$scope.phoneNumberCallMe = $("#phoneNumberCallMe").val();
				if ($scope.phoneNumberCallMe != "") {
					$("#botonLlamameCallMe").prop("disabled", true);

					var functionAnswer = function (answer, time) {
						$("#botonLlamameCallMe").prop("disabled", false);
						$scope.answer_CallMe = answer;
						$scope.$apply();
						$scope.modal_callmeHide();
						$scope.modal_answer();
						setTimeout(function () {
							$scope.modal_answerHide();
						}, time);

					};
					callMe(idTienda, $scope.phoneNumberCallMe, functionAnswer);

				} else {
					alert("Es necesario ingresar un número de celular");
				}
			}

			$scope.chat_status = "off";

			$scope.iniciarChat = function () {
				if ($scope.chat_status == "off") {
					$("#chat-options-1").slideUp(500);
					$("#chat-options-2").slideDown(500);
					$scope.chat_status = "on";
				} else {
					$("#chat-options-2").slideUp(500);
					$("#chat-options-1").slideDown(500);
					$scope.chat_status = "off";
				}
			}

			/*
			* Traer saldos del servidor
			*/
			$scope.getSaldosService = function (functionEnd, functionEndError) {
				$(".download_text").html("Actualizando Saldo...");
				console.log("Capa gris: SaldosService");
				$('#modalLoading').modal('show');

				var failFunction = function (msg) {
					if (!$rootScope.isActiveProcesos) {
						console.log("Se va a cerrar la capa gris por 6675");
						$('#modalLoading').modal('hide');
					}

					$(".snake").css("-webkit-animation", "snakemove 2s infinite linear");
					$(".snake").css("-moz-animation", "snakemove 2s infinite linear");
					$(".snake").css("-ms-animation", "snakemove 2s infinite linear");
					$(".snake").css("animation", "snakemove 2s infinite linear");
					$scope.bndObteniendoSaldo = false;
					$scope.$apply();

					if (functionEndError)
						functionEndError();
					console.log("Error $scope.getSaldosService");
				};

				var functionSuccess = function (paramEncripter) {

					var fSuccess = function (contEncripter) {

						var successTransaction = function (objService) {

							var transactionSuccess = function (response) {
								if (!$rootScope.isActiveProcesos) {
									console.log("Se va a cerrar la capa gris por 6699");
									$('#modalLoading').modal('hide');
								}
								//console.log("ConsultaSaldoBolsaFabricante",response);
								var registroResp = JSON.parse(response).saldo;

								if (registroResp.bolsa)
									infoService.saldoBE = registroResp.bolsa;
								else
									infoService.saldoBE = 0;

								if (registroResp.ta)
									infoService.saldoCO = registroResp.ta;
								else
									infoService.saldoCO = 0;

								if (registroResp.comisionesRed != null && registroResp.comisionesRed != undefined)
									infoService.saldoRed = registroResp.comisionesRed;

								infoService.saldoBAT = null;
								infoService.saldoModelo = null;

								if (registroResp.fabricante) {
									for (var indexFab = 0; indexFab < registroResp.fabricante.length; indexFab++) {
										if (registroResp.fabricante[indexFab].nombre.includes("MOD")) {
											infoService.saldoModelo = registroResp.fabricante[indexFab].saldo;
										} else if (registroResp.fabricante[indexFab].nombre.includes("BAT")) {
											infoService.saldoBAT = registroResp.fabricante[indexFab].saldo;
										}
									}
								}
								if (functionEnd)
									functionEnd(infoService.saldoBE, infoService.saldoCO, infoService.saldoBAT, infoService.saldoModelo);

								datasTest =
								{
									saldoBE: infoService.saldoBE,
									saldoCO: infoService.saldoCO,
									saldoBAT: infoService.saldoBAT,
									saldoModelo: infoService.saldoModelo
								};

								var functionSuccessSaveSession = function () {
									console.log("Saldo Guardado en BD");
								};
								// alert("se actualizaaaaaaaaaa Mac Address 20");
								dbSql.updateRows("tb_usuarioVM", datasTest, [], [], functionSuccessSaveSession);

							};

							if (objService.response.error && objService.response.error != "false") {
								failFunction("¡Error " + objService.response.idError + "! " + objService.response.msg);
							} else {
								desencriptarThread(objService.response.msg, transactionSuccess, failFunction, null, null, infoService.key);
							}
						}

						var request = {
							"request":
							{
								"param": $scope.param,
								"cont": contEncripter
							}
						};
						console.log("ConsultaSaldoBolsaFabricante", JSON.stringify(request));
						//servicioPOSTMovil(JSON.stringify(request), successTransaction, failFunction,'consultaSaldo',10000);
						servicioPOSTConsultaSaldos(JSON.stringify(request), successTransaction, failFunction, "consultaSaldo", 10000);
					};

					$scope.param = paramEncripter;

					var cont = {
						"transaccion": {
							"infoTransaccion": {
								"type": "CBT",
								"idTipoPago": 5,
								"idTransSwitch": generateIdTransaction(infoService.idUsuarioOrigen)
							},
							"aliasUsuarioOrigen": infoService.alias
						}
					}

					encriptarThread(JSON.stringify(cont), fSuccess, failFunction, null, null, infoService.key);
				};

				var param = {
					"idUsuario": parseInt(idTienda),
					"idUsuarioOrigen": parseInt(infoService.idUsuarioOrigen),
					"idDisp": String(infoService.macAddress),
					"idTransaction": String(generateIdTransaction(infoService.idUsuarioOrigen)),
					"cifrado": true,
					"idApp": infoService.idAppMovil,
					"appVersion": infoService.versionApp,
					"versionBD": String(versionComisiones),
					"macAddress": String(infoService.macAddress)
				};
				encriptarThread(JSON.stringify(param), functionSuccess, failFunction, null, null, passphrase);
			};

			//Indicators
			$scope.indicators_status = "off";

			$scope.activateIndicators = function () {
				if ($scope.indicators_status == "off") {
					$("#indicators-pop").slideDown(500);
					$scope.indicators_status = "on";
				} else {
					$("#indicators-pop").slideUp(500);
					$scope.indicators_status = "off";
				}
			}

			$rootScope.pathPause = "/";

			// Función ejecutada cuando la app entra en background
			function onPause() {
			}

			// Función ejecutada cuando la app sale del backgroud
			function onResume() {
				console.log("esta de regreso ");
				timeTotal = new Date();
				if ($rootScope.journeySales == true) {
					if (angular.element(document.getElementById("vventa")).scope().venta1.length == 0) {
						angular.element(document.getElementById("vventa")).scope().processCode("7501073830509", true);
					}

					setTimeout(function () { $("#journeySales").trigger("joyride:next"); }, 1000);


					$("#ng-curtain").slideDown(1000);
					//$rootScope.setProdSaleJourney = false;
				}

				//window.location.href="#/splash";
			}

			/**
			 * Funcion del evento backbutton.
			 * Al dar click en el boton de back, te saca de la aplicación dependiendo de
			 * la pantalla donde te encuentres.
			 */
			$rootScope.blockBackkeyDown = false;
			$rootScope.blockBackkeyDownAccion = 0;
			function onBackKeyDown(e) {
				var currentPath = $location.path();
				// if (currentPath == '/sales'
				// 	|| currentPath == '/'
				// 	|| currentPath == '/registro'
				// 	|| currentPath == '/splash') {
				// 	//alert("Saliendo de la aplicación " + currentPath);
				// 	e.preventDefault();
				// 	navigator.app.exitApp();
				// }
				console.log("currentPath", currentPath, "$rootScope.blockBackkeyDown", $rootScope.blockBackkeyDown, "$rootScope.blockBackkeyDownAccion", $rootScope.blockBackkeyDownAccion);
				if (!$rootScope.blockBackkeyDown && !$rootScope.blockBackkeyDownImportant) {
					if (menuPrincipal && menuPrincipal.open) {
						menuPrincipal._resetMenu();
					} else {
						if (currentPath == '/home'
							|| currentPath == '/'
							|| currentPath == '/registro'
							|| currentPath == '/splash') {
							//alert("Saliendo de la aplicación " + currentPath);
							//e.preventDefault();
							navigator.app.exitApp();
						} else {
							//alert("backHistory " + currentPath);
							if ("/bolsa_fabricante") {
								if ($(".modal.in").length > 0) {
									$(".modal.in").modal("hide");
									return;
								}
								window.history.back();
							} else if (currentPath == '/sales'
								//|| currentPath == '/inventario'
								|| currentPath == '/mi-negocio-mosaico'
								|| currentPath == '/academia-vm'
								|| currentPath == '/red-vm'
								|| currentPath == '/notificaciones'
							) {
								$location.path("/home");
								$scope.$apply();
								// navigator.app.exitApp();
							} else if (currentPath == '/clientes') {
								if ($(".toast:visible").length > 0) {
									$(".toast:visible").fadeOut();
									return;
								}
								if ($(".modal.in").length > 0) {
									$(".modal.in").modal("hide");
									return;
								}
								$location.path("/mi-negocio-mosaico");
								$scope.$apply();
							} else if (currentPath == '/corteCaja'
								|| currentPath == '/mi-negocio-actividad'
								|| currentPath == '/mi-negocio-movimientos-bolsa'
								|| currentPath == '/transacciones-tc'
								|| currentPath == '/lista-usuarios'
								|| currentPath == 'clientes'

								|| currentPath == '/mi-negocio'
								|| currentPath == '/mi-negocio-detalle'
								|| currentPath == '/mi-negocio-detalle-history'
								|| currentPath == '/mi-negocio-repTA'
								|| currentPath == '/mi-negocio-repBE'

							) {
								$location.path("mi-negocio-mosaico");
								$scope.$apply();
							} else if (currentPath == '/credito'
							) {
								$location.path("mi-negocio-mosaico");
								$scope.$apply();
							} else if (currentPath == "/retos"
								|| currentPath == '/inventario_menu'
								|| currentPath == '/ofertas'
								|| currentPath == '/notificaciones'
							) {
								if ($(".toast:visible").length > 0) {
									$(".toast:visible").fadeOut();
									return;
								}
								if ($(".modal.in").length > 0) {
									$(".modal.in").modal("hide");
									return;
								}

								$location.path("/home");
								$scope.$apply();
							} else if (currentPath == "/inventario"
								|| currentPath == '/entradas-inventario'
								|| currentPath == '/salidas-inventario'
								|| currentPath == '/inventario_ajustes'
								|| currentPath == '/inventario_registro'
							) {
								if ($(".toast:visible").length > 0) {
									$(".toast:visible").fadeOut();
									return;
								}
								if ($(".modal.in").length > 0) {
									$(".modal.in").modal("hide");
									return;
								}

								$location.path("/inventario_menu");
								$scope.$apply();
							} else if (currentPath == "/ofertas_tontas") {
								if ($(".modal.in").length > 0) {
									$(".modal.in").modal("hide");
									return;
								}
								if ($("#sectionImg:visible").length > 0) {
									$("#sectionImg").hide();
									$(".contenedor-ofertastontas").show();
									$(".bar-catalogos").show();
									return;
								}

								$location.path("/home");
								$scope.$apply();
							} else {
								e.preventDefault();
								navigator.app.backHistory();
							}
						}
						console.log("click con function");
					}
				} else if (!$rootScope.blockBackkeyDownImportant) {
					switch ($rootScope.blockBackkeyDownAccion) {
						case 1:
							$scope.modal_callmeHide();
							$rootScope.blockBackkeyDownAccion = 0;
							break;
						case 2:
							$rootScope.$emit("CallFormasPagoClose", {});
							$rootScope.blockBackkeyDownAccion = 0;
							break;
						case 3:
							$rootScope.$emit("CallModalGranelClose", {});
							$rootScope.blockBackkeyDownAccion = 0;
							break;
						case 4:
							$rootScope.$emit("CallClosePopTA", {});
							$rootScope.blockBackkeyDownAccion = 0;
							break;
						case 5:
							$rootScope.$emit("CallModalEfectivoClose", {});
							$rootScope.blockBackkeyDownAccion = 0;
							break;
						case 6://Detalle Inventario
							console.log("modal-detalle", "rout");
							$rootScope.$emit("CallCloseDetalle", {});
							break;
						case 7://Detalle Inventario
							$rootScope.$emit("CallModalBulkProductNewClose", {});
							$rootScope.blockBackkeyDownAccion = 0;
							break;
						case 8:
							$rootScope.$emit("CallmodalPagoServicioClose", {});
							$rootScope.blockBackkeyDownAccion = 0;
							break;

						case 9://Detalle Inventario
							$rootScope.$emit("CallmodalTarjeta", {});
							$rootScope.blockBackkeyDownAccion = 0;
							break;

						case 10://Detalle Inventario
							$rootScope.$emit("Callmodal_paynet", {});
							$rootScope.blockBackkeyDownAccion = 0;
							break;

						case 11:
							$rootScope.$emit("Callmodal_Bancomer", {});
							$rootScope.blockBackkeyDownAccion = 0;
							break;

						case 12:
							$rootScope.$emit("Callmodal_barreCode", {});
							$rootScope.blockBackkeyDownAccion = 0;
							break;

						case 13:
							$rootScope.$emit("CallHelpServicePaymentClose", {});
							$rootScope.blockBackkeyDownAccion = 0;
							break;

						default:
							console.log("Bloqueada...");
					}
				}
			}

			//Inicializa bluetooth
			if (!$rootScope.isTPV) {
				$rootScope.permisosBluetooth($rootScope.getBluetoothDeviceList);
			}

		}

		/*
		* Función para el boton Back, regresar a donde estabas antes
		*/
		$scope.backToback = function () {
			navigator.app.backHistory();
		}

		// Se comenta la inicializacion del banner VM
		/*$scope.listBanners = [
			{
				imagen: 'img/banner_bimbo.jpg',
				accion: $sce.trustAsResourceUrl('https://docs.angularjs.org/')
			},
			{
				imagen: 'img/banner_dove.jpg',
				accion: $sce.trustAsResourceUrl('http://getbootstrap.com/')
			},
			{
				imagen: 'img/banner_coca.png',
				accion: $sce.trustAsResourceUrl("https://www.youtube.com/embed/fl1FTTME524")
			},
			{
				imagen: 'img/banner_coca_asiatica.jpg',
				accion: $sce.trustAsResourceUrl("http://cordova.apache.org/")
			},
		];
	
		$scope.imgsrc = $scope.listBanners[0].imagen;
		$scope.accion = $scope.listBanners[0].accion;
		$scope.tiempo = 0;*/

		// Muestra el modal del banner con su url
		// $scope.modalBanner = function() {
		// 	$scope.accion2 = $scope.accion;
		// 	$("#modal-banner").modal("show");
		// 	clearInterval(intervalo);
		// }

		// Cambio de banner
		function iniciarInterval() {
			if ($scope.tiempo >= ($scope.listBanners.length - 1)) {
				$scope.tiempo = 0;
			} else {
				$scope.tiempo += 1;
			}

			$scope.imgsrc = $scope.listBanners[$scope.tiempo].imagen;
			$scope.accion = $scope.listBanners[$scope.tiempo].accion;
			$scope.$apply();
		}

		$scope.modalBannerClose = function () {
			$('#modal-banner').modal('hide');
			$scope.accion2 = "";
			intervalo = setInterval(iniciarInterval, 30000);
		}


		$scope.notificaciones = [
			{
				titulo: "Notificación Ventas",
				contenido: "Lorem ipsum dolor sit amet, consectetur adipisicing elit. Quas suscipit quae optio error eos dolore ipsum sed! Explicabo vitae quos totam commodi recusandae, in, amet iure facilis! Consequatur, ad, dolorem.",
				enlace: "/sales"
			},
			{
				titulo: "Notificación Mi Negocio",
				contenido: "Lorem ipsum dolor sit amet, consectetur adipisicing elit. Quas suscipit quae optio error eos dolore ipsum sed! Explicabo vitae quos totam commodi recusandae, in, amet iure facilis! Consequatur, ad, dolorem.",
				enlace: "/mi-negocio"
			},
			{
				titulo: "Notificación compras",
				contenido: "Lorem ipsum dolor sit amet, consectetur adipisicing elit. Quas suscipit quae optio error eos dolore ipsum sed! Explicabo vitae quos totam commodi recusandae, in, amet iure facilis! Consequatur, ad, dolorem.",
				enlace: "/compras"
			},
			{
				titulo: "Notificación Ofertas",
				contenido: "Lorem ipsum dolor sit amet, consectetur adipisicing elit. Quas suscipit quae optio error eos dolore ipsum sed! Explicabo vitae quos totam commodi recusandae, in, amet iure facilis! Consequatur, ad, dolorem.",
				enlace: "/ofertas"
			},
			{
				titulo: "Notificación Bolsa Electronica",
				contenido: "Lorem ipsum dolor sit amet, consectetur adipisicing elit. Quas suscipit quae optio error eos dolore ipsum sed! Explicabo vitae quos totam commodi recusandae, in, amet iure facilis! Consequatur, ad, dolorem.",
				enlace: "/bolsa-electronica"
			}
		];

		$scope.notificacionPath = function (enlace) {
			$location.path(enlace);
			$('#modal-notifications').modal('hide');
		}

		// Spinner de carga
		$rootScope.loading = function () {
			/*$rootScope.cargando = true;
			angular.element(document).ready(function() {
				setTimeout(function() {			angular.element('#spinner').addClass('remove-spin');
					angular.element('#div-spinner').addClass('remove-div-spin');
					setTimeout(function() {
						$rootScope.cargando = false;
						$rootScope.$apply();
					}, 2800);
				}, 2000);
			});*/
		}

		$scope.closeVersionDetalles = function (reportaFinUpdate) {
			UsuariosService.setFirebase(firebase);
			//var objVersion = UsuariosService.getObjectVersion( infoService );
			//UsuariosService.addVersion(objVersion);
			$('#detalleVersion').modal('hide');
			if (reportaFinUpdate)
				$scope.ejecutaProcesoModal();
		};

		/*$scope.getUserCellPhone = function(){
			if($rootScope.networkStatusConnection)
			{
				var refPerfilGeneral = firebase.database().ref("perfiles/" + idTienda + "/general/celular");
				refPerfilGeneral.once("value",function(snapshot){
					if(snapshot.val() != null)
					$rootScope.userCellPhone =snapshot.val();
				});
			}
		};*/

		$scope.updateAutocomplete = function () {
			var deferred = $q.defer();
			if ($rootScope.networkStatusConnection) {
				var syncAutoCompleteDB = function () {
					console.log("Actualizar tabla de autocomplete.");
					var refUpdateAutocomplete = firebase.database().ref("Tiendas/" + idTienda + "/autoCompleteMensajeria");
					refUpdateAutocomplete.once("value", function (snapshot) {
						var flags = snapshot.val();
						snapshot.forEach(function (childSnapshot) {
							dbSql.makeInDB("INSERT INTO tb_auto_complete (valor,tipo,fecha_uso) values ('" + childSnapshot.child("valor").val() + "'," + childSnapshot.child("tipo").val() + ",'" + childSnapshot.child("fechaUltimoUso").val() + "');", [], null);
						});
						console.log("Proceso Grupal Autocomplete.");
						deferred.resolve("Autocomplete actualizado exitosamente");
					});
				}

				var functionError = function (err) {
					deferred.reject("Error al eliminar tb_auto_complete: ", err);
				}

				dbSql.makeInDB("DELETE FROM tb_auto_complete;", [], syncAutoCompleteDB, functionError);
			}
			else {
				deferred.reject("Sin internet para actualizar autocomplete");
			}
			return deferred.promise;
		};

		$scope.checkInicialUpdate = false;
		$scope.updateAvailableCheck = function (reportaFinUpdate = false) {
			$scope.checkInicialUpdate = true;
			$scope.reportaFinUpdate = reportaFinUpdate;

			$scope.updateAvailable = JSON.parse(localStorage.getItem("updateAvailable"));
			//validaciones para mostrar mensaje de actualizacion
			if (!$scope.updateAvailable) {
				var promise = $rootScope.getDetalleVersion(versionApp);
				promise.then(function (res) {
					$scope.detalleVersion = res;

					$scope.lastVersion = {};
					$scope.lastVersion.lastAppVersion = versionApp;
					$scope.lastVersion.notificarDetalle = false;

					localStorage.setItem("updateAvailable", JSON.stringify($scope.lastVersion));

					//$('#detalleVersion').modal('show');
					console.log("Se va a cerrar la capa gris por 7215");
					$('#modalLoading').modal('hide');
					if ($('#modalLoading').hasClass("in")) {
						$('#modalLoading').removeClass("in");
						$('#modalLoading').hide();
					}
					if (!$scope.$$phase) $scope.$apply();
				}, function (err) {
					console.log(err);
				});
			} else if ($scope.updateAvailable.lastAppVersion == versionApp && $scope.updateAvailable.notificarDetalle) {

				var promise = $rootScope.getDetalleVersion(versionApp);
				promise.then(function (res) {
					$scope.detalleVersion = res;

					console.warn(".:lastAppVersionAppD00", $scope.appVersion);
					console.warn(".:Version Actual", versionApp);

					$scope.lastVersion = {};
					$scope.lastVersion.lastAppVersion = $scope.updateAvailable.lastAppVersion;
					$scope.lastVersion.notificarDetalle = false;

					localStorage.setItem("updateAvailable", JSON.stringify($scope.lastVersion));

					//$('#detalleVersion').modal('show');

					console.log("Se va a cerrar la capa gris por 7242");
					$('#modalLoading').modal('hide');
					if ($('#modalLoading').hasClass("in")) {
						$('#modalLoading').removeClass("in");
						$('#modalLoading').hide();
					}
					if (!$scope.$$phase) $scope.$apply();
				}, function (err) {
					console.log(err);
				});
			}

			//Validar que tenga conexion a internet
			if ($scope.configuracionesGlobales) {
				if (lastAppVersion == null && $scope.configuracionesGlobales.versionAppActual && $scope.configuracionesGlobales.appFechaLimite) {
					lastAppVersion = $scope.configuracionesGlobales.versionAppActual;
					console.log("lastAppVersionAppD00", lastAppVersion);
					console.log("Version Actual", versionApp);
					if (lastAppVersion > versionApp) {
						$scope.lastVersion = {};
						$scope.lastVersion.lastAppVersion = lastAppVersion;
						$scope.lastVersion.notificarDetalle = true;
						$scope.lastVersion.masTarde = true;

						var fechaLimite = $scope.configuracionesGlobales.appFechaLimite;
						if (new Date(fechaLimite) < new Date()) {
							$scope.lastVersion.masTarde = false;
						}

						localStorage.setItem("updateAvailable", JSON.stringify($scope.lastVersion));
						$('#modalLoading').modal('hide');
						if ($('#modalLoading').hasClass("in")) {
							$('#modalLoading').removeClass("in");
							$('#modalLoading').hide();
						}
						$('#updateAvailable').modal('show');
					} else {
						$scope.ejecutaProcesoModal();
					}
				} else if ($scope.configuracionesGlobales.appFechaLimite) {
					console.log("lastAppVersionAppD00", lastAppVersion);
					console.log("Version Actual", versionApp);
					if (lastAppVersion > versionApp) {
						//Se bloquea botón de Back
						$rootScope.blockBackkeyDown = true;

						$scope.lastVersion = {};
						$scope.lastVersion.lastAppVersion = lastAppVersion;
						$scope.lastVersion.notificarDetalle = true;
						$scope.lastVersion.masTarde = true;

						var fechaLimite = $scope.configuracionesGlobales.appFechaLimite;
						if (new Date(fechaLimite) < new Date()) {
							$scope.lastVersion.masTarde = false;
							$('#updateAvailableBlock').modal('show');
							$('#modalLoading').modal('hide');
							if ($('#modalLoading').hasClass("in")) {
								$('#modalLoading').removeClass("in");
								$('#modalLoading').hide();
							}
						} else {
							$('#updateAvailable').modal('show');
							$('#modalLoading').modal('hide');
							if ($('#modalLoading').hasClass("in")) {
								$('#modalLoading').removeClass("in");
								$('#modalLoading').hide();
							}
						}
						localStorage.setItem("updateAvailable", JSON.stringify($scope.lastVersion));
					} else if (reportaFinUpdate) {
						$scope.ejecutaProcesoModal();
					}
				}
			}
		}

		$scope.lastUpdateAvailable = function (reportaFinUpdate) {
			$('#updateAvailable').modal('hide');
			if (reportaFinUpdate)
				$scope.ejecutaProcesoModal();
		}

		$rootScope.validarPerfiles = function () {
			$rootScope.perfilPendiente = false;
			$rootScope.pantallasPendientes = [];
			$rootScope.respuestasPantallas = [];
			if (!$scope.$$phase) $scope.$apply();
			if ($rootScope.networkStatusConnection) {
				var pantallasFaltantes = [];
				var refPantallas = firebase.database().ref("/configuraciones/EyPagoPos/perfiles");
				refPantallas.orderByChild("status").equalTo(1).once("value", function (snapshot) {
					var pantallas = snapshot.val();
					pantallas = pantallas.sort(function (a, b) {
						return (a.orden - b.orden)
					});

					var refRespuestas = firebase.database().ref("/perfiles/" + idTienda);
					refRespuestas.once("value", function (snapshot) {
						var respuestas = snapshot.val();
						$rootScope.respuestasPantallas = respuestas;
						if (respuestas != null) {
							var arrayIndexPantallas = Object.keys(respuestas);
							$.each(pantallas, function (index, value) {
								console.log("Pantalla a validar", value);
								if (value) {
									if (arrayIndexPantallas.indexOf(value.path) != -1) {
										if (value.tipo == 1 || value.tipo == 2) {
											var campos = value.campos;
											$scope.verificaCamposPantalla(campos, respuestas[value.path], value);
										}
										if (value.tipo == 3) {
											if (value.version != respuestas[value.path].version) {
												var arrayIndexPantallasPendientes = [];
												$.each($rootScope.pantallasPendientes, function (ind, val) {
													arrayIndexPantallasPendientes.push(val.path);
												});

												if (arrayIndexPantallasPendientes.indexOf(value.path) == -1) {
													$rootScope.perfilPendiente = true;
													$rootScope.pantallasPendientes.push(value);
													if (!$scope.$$phase) $scope.$apply();
												}
											}
										}
									}
									else {
										var arrayIndexPantallasPendientes = [];
										$.each($rootScope.pantallasPendientes, function (ind, val) {
											arrayIndexPantallasPendientes.push(val.path);
										});

										if (arrayIndexPantallasPendientes.indexOf(value.path) == -1) {
											$rootScope.perfilPendiente = true;
											$rootScope.pantallasPendientes.push(value);
											if (!$scope.$$phase) $scope.$apply();
										}
									}
								}
							});
							try {
								if ($rootScope.imagenPerfil != $rootScope.respuestasPantallas.bienvenidoPerfil.fotoPerfil) {
									$rootScope.imagenPerfil = $rootScope.respuestasPantallas.bienvenidoPerfil.fotoPerfil;
									localStorage.setItem('imagenPerfil', $rootScope.imagenPerfil);
									$rootScope.$apply();
								}
							} catch (e) {
								console.e("Error al procesar imagen de perfil", e);
							}
						}
						else {
							$rootScope.perfilPendiente = true;
							if (!$scope.$$phase) $scope.$apply();
						}
						$scope.validaInformacionPerfil();
					});
				});
			}
		}

		$scope.verificaCamposPantalla = function (campos, respuestas, pantalla) {
			var arrayIndexRespuestas = Object.keys(respuestas);
			arrayIndexPantallas = [];
			$.each($rootScope.pantallasPendientes, function (index, value) {
				arrayIndexPantallas.push(value.path);
			});
			$.each(campos, function (index, value) {
				if (arrayIndexRespuestas.indexOf(value) == -1 && arrayIndexPantallas.indexOf(pantalla.path) == -1) {
					$rootScope.perfilPendiente = true;
					$rootScope.pantallasPendientes.push(pantalla);
					if (!$scope.$$phase) $scope.$apply();
				}
			});
		}

		$rootScope.pathToPerfiles = false;
		$scope.validaInformacionPerfil = function () {
			//console.log("Info Perfil " + JSON.stringify($rootScope.respuestasPantallas));
			$rootScope.pathToPerfiles = false;
			var general = false;
			var ubicacion = false;

			//Campos General
			if ($rootScope.respuestasPantallas.general
				&& $rootScope.respuestasPantallas.general.celular && $rootScope.respuestasPantallas.general.celular != ""
				&& $rootScope.respuestasPantallas.general.correo && $rootScope.respuestasPantallas.general.correo != ""
				&& $rootScope.respuestasPantallas.general.nombre && $rootScope.respuestasPantallas.general.nombre != ""
				&& $rootScope.respuestasPantallas.general.paterno && $rootScope.respuestasPantallas.general.paterno != ""
				&& $rootScope.respuestasPantallas.general.materno && $rootScope.respuestasPantallas.general.materno != ""
			) {
				general = true;
			}

			//Campos Ubicacion
			if ($rootScope.respuestasPantallas.ubicacion
				&& $rootScope.respuestasPantallas.ubicacion.calle && $rootScope.respuestasPantallas.ubicacion.calle != ""
				&& $rootScope.respuestasPantallas.ubicacion.ciudad && $rootScope.respuestasPantallas.ubicacion.ciudad != ""
				&& $rootScope.respuestasPantallas.ubicacion.colonia && $rootScope.respuestasPantallas.ubicacion.colonia != ""
				&& $rootScope.respuestasPantallas.ubicacion.cp && $rootScope.respuestasPantallas.ubicacion.cp != ""
				&& $rootScope.respuestasPantallas.ubicacion.estado && $rootScope.respuestasPantallas.ubicacion.estado != ""
				&& $rootScope.respuestasPantallas.ubicacion.latitud && $rootScope.respuestasPantallas.ubicacion.latitud != ""
				&& $rootScope.respuestasPantallas.ubicacion.longitud && $rootScope.respuestasPantallas.ubicacion.longitud != ""
				//&& $rootScope.respuestasPantallas.ubicacion.municipio && $rootScope.respuestasPantallas.ubicacion.municipio !=""
				&& $rootScope.respuestasPantallas.ubicacion.numero && $rootScope.respuestasPantallas.ubicacion.numero != ""
			) {
				ubicacion = true;
			}

			if (!general || !ubicacion) {
				$rootScope.pathToPerfiles = true;
				$rootScope.perfilPendiente = true;
				if (!$scope.$$phase) $scope.$apply();
			}

			console.log("Falta informacion de perfiles? " + $rootScope.perfilPendiente);

		}

		$rootScope.editarPerfilRegistro = function () {
			if ($rootScope.networkStatusConnection) {
				if (infoService.idTienda == null) {
					alert("Acción no disponible.");
					return;
				}

				$timeout(function () {
					menuPrincipal._resetMenu();
				}, 100);
				$rootScope.backLastPath = $location.path();
				$location.path("/perfil");
			}
			else {
				$scope.messageShow("<strong>¡Upss!</strong> No tienes conexion a internet");
			}
		}

		$rootScope.isMapGoogle = true;
		$scope.cargarGooogleMaps = function () {
			if ($rootScope.isMapGoogle) {
				var deferred = $q.defer();
				var my_awesome_script = document.createElement('script');

				my_awesome_script.setAttribute('src', 'https://maps.googleapis.com/maps/api/js?key=' + mapService.key + '&sensor=false');

				document.head.appendChild(my_awesome_script);
				console.log("Proceso Grupal Carga Google Maps Exitoso");
				deferred.resolve("Carga Google Maps Exitoso");
				$rootScope.isMapGoogle = false;
				return deferred.promise;
			}
		}

		$scope.getLocationDay = function () {
			var deferred = $q.defer();
			$rootScope.permisosLocation(function () {
				console.log("Inicia Geolocalización");
				if ($rootScope.networkStatusConnection) {
					var fechaLocation = $recursosVM.formatDatetoString(new Date(), "yyyy-mm-dd hh:mm:ss.ii");
					if (localStorage.getItem("fechaLocation") === null || localStorage.getItem("fechaLocation") != $recursosVM.formatDatetoString(new Date(fechaLocation), "yyyy-mm-dd")) {
						console.log("fechaLocation Geolocalización", fechaLocation);
						var usuarioLocation = infoService.idUsuarioOrigen;
						$geolocation.getCurrentPosition({ maximumAge: 20000, timeout: 20000, enableHighAccuracy: true }).then(function (location) {
							$scope.latitudDevice = $geolocation.position.coords.latitude;
							$scope.longitudDevice = $geolocation.position.coords.longitude;
							$scope.tipoGeolocalizacion = $geolocation.position.tipo;
							console.log("Obtener Latitud Geolocalización", $scope.latitudDevice);
							console.log("Obtener Longitud Geolocalización", $scope.longitudDevice);
							var obj = {
								tienda: parseInt(idTienda),
								device: parseInt(infoService.idUsuarioOrigen),
								fecha: fechaLocation,
								latitud: $scope.latitudDevice,
								longitud: $scope.longitudDevice,
								aliasDevice: infoService.alias,
								idApp: idAppMovil,
								tipo: $scope.tipoGeolocalizacion
							}
							var newKeyLocation = firebase.database().ref("geolocalizacion").push().key;
							firebase.database().ref("geolocalizacion/" + newKeyLocation).set(obj);
							firebase.database().ref("Tiendas/" + idTienda + "/geolocalizacion/" + newKeyLocation).set(true);
							localStorage.setItem('fechaLocation', $recursosVM.formatDatetoString(new Date(fechaLocation), "yyyy-mm-dd"));
							console.log("Proceso Grupal Geolocalización obtenida exitosamente");
							$('#modalLoading').modal('hide');
							if ($('#modalLoading').hasClass("in")) {
								$('#modalLoading').removeClass("in");
								$('#modalLoading').hide();
							}
							if (!$scope.$$phase) $scope.$apply();
							deferred.resolve("Geolocalización obtenida exitosamente");
						}, function (error) {
							console.log("No se pudo obtener su geolocalizacion:", error);
							deferred.reject("No se pudo obtener su geolocalizacion:");
						});
					}
					else {
						$('#modalLoading').modal('hide');
						if ($('#modalLoading').hasClass("in")) {
							$('#modalLoading').removeClass("in");
							$('#modalLoading').hide();
						}
						if (!$scope.$$phase) $scope.$apply();
						console.log("Proceso Grupal Geolocalización obtenida previamente");
						deferred.resolve("Geolocalización obtenida previamente");
					}
				}
				else {
					deferred.reject("Sin internet, no se puede generar geolocalizacion");
				}
			});
			return deferred.promise;
		}

		$rootScope.getVersionTelepeaje = function (isProceso = false) {

			if (isProceso) {
				var deferred = $q.defer();
			}

			var fUpdateCatTelepeaje = function (versionTelepeajes) {
				var updateTelepeajesCatalog = function (snapshot) {
					if (snapshot.exists()) {
						var insertCatalog = function () {
							var objectCatalog = Object.keys(snapshot.val());

							var functionSuccess = function (tx, rs) {
								if (rs.rowsAffected > 0)
									console.log("$scope.getVersionTelepeaje", "Versión Catalogos Telepeajes Actualizada");
							};

							objectCatalog.forEach(function (item) {

								var objRole = {
									'SKU': snapshot.child(item).val().sku,
									'Nombre': snapshot.child(item).val().Nombre,
									'Type': snapshot.child(item).val().tipo,
									'Precio': snapshot.child(item).val().precio,
									'Comision': snapshot.child(item).val().comision,
									'urlLogo': snapshot.child(item).val().logo
								};

								dbSql.insertOrReplaceRow("tb_telepeajes", objRole, functionSuccess);
							});
							//Actualiza la version en la TABLA
							dbSql.makeInDB("update VersionInformation set versionTelepeajes = '" + versionTelepeajes + "';", null, null);
						};
						dbSql.makeInDB("DELETE FROM tb_telepeajes;", [], insertCatalog, null);
					}
				};

				var refVersionTelepeajes = firebase.database().ref("catalogos/" + idAppMovil + "/Telepeaje");
				refVersionTelepeajes.once("value", updateTelepeajesCatalog);
			};
			var versionTelepeajes = 0;
			var successVersion = function (tx, rs) {
				if (rs.rows.length > 0) {
					var checkVersion = function (snapshot) {
						var flagTelepeajes = (versionTelepeajes !== String(snapshot.val().Telepeaje)) ? true : false;
						if (flagTelepeajes) {
							fUpdateCatTelepeaje(String(snapshot.val().Telepeaje));
						}
					};

					versionTelepeajes = rs.rows.item(0).versionTelepeajes;
					//Compara con la versión de firebase
					var refVersion = firebase.database().ref("catalogos/" + idAppMovil + "/versionCatalogos");
					refVersion.once("value", checkVersion);
				} else {//Sin registro en base de datos

				}
			}
			dbSql.makeInDB('select * from VersionInformation;', null, successVersion);

			if (isProceso) {
				deferred.resolve("Carga de VersionTelepeaje");
				return deferred.promise;
			}
		}

		//Obtener catalogo de PS
		$rootScope.getVersionPagoServicio = function (isProceso = false) {
			if (isProceso) {
				var deferred = $q.defer();
			}

			var fUpdateCatPS = function (versionPS) {
				var updatePScatalog = function (snapshot) {
					if (snapshot.exists()) {
						var insertCatalog = function () {
							var objectCatalog = Object.keys(snapshot.val());

							var functionSuccess = function (tx, rs) {
								if (rs.rowsAffected > 0)
									console.log("$scope.downloadCatalogs", "Versión Catalogos PS Actualizada");
							};

							objectCatalog.forEach(function (item) {
								var objRole = {
									'nombre': snapshot.child(item).val().NombreServicio,
									'sku': snapshot.child(item).val().sku,
									'type': snapshot.child(item).val().tipoDeTransaccion,
									'urlLogo': snapshot.child(item).val().logoServicio,
									'urlAyuda': snapshot.child(item).val().imgAyuda,
									'consulta': snapshot.child(item).val().consulta,
									'referencia2': snapshot.child(item).val().referencia2,
									'comision': snapshot.child(item).val().comision,
									'comisionDisponible': snapshot.child(item).val().comisionDisponible,
									'porcentajeTendero': snapshot.child(item).val().porcentajeTendero,
									'porcentajeVM': snapshot.child(item).val().porcentajeVM
								};

								dbSql.insertOrReplaceRow("tb_pagoServicios", objRole, functionSuccess);
							});
							$rootScope.getCatalogService();
							//Actualiza la version en la TABLA
							dbSql.makeInDB("update VersionInformation set versionPS = '" + versionPS + "';", null, null);
						};
						dbSql.makeInDB("DELETE FROM tb_pagoServicios;", [], insertCatalog, null);
					}
				};
				var refVersionPS = firebase.database().ref("catalogos/" + idAppMovil + "/pagoServicios");
				refVersionPS.once("value", updatePScatalog);
			};

			var versionPS = 0;
			var successVersion = function (tx, rs) {
				if (rs.rows.length > 0) {
					var checkVersion = function (snapshot) {
						var flagPS = (versionPS !== String(snapshot.val().pagoServicios)) ? true : false;
						if (flagPS) {
							fUpdateCatPS(String(snapshot.val().pagoServicios));
						}
					};

					versionPS = rs.rows.item(0).versionPS;
					//Compara con la versión de firebase
					var refVersion = firebase.database().ref("catalogos/" + idAppMovil + "/versionCatalogos");
					refVersion.once("value", checkVersion);
				} else {//Sin registro en base de datos

				}
			};
			dbSql.makeInDB('select * from VersionInformation;', null, successVersion);

			if (isProceso) {
				deferred.resolve("Carga de getVersionPagoServicio");
				return deferred.promise;
			}
		}

		$rootScope.configurationOrderObj = {};
		$rootScope.getVersionOrderConfiguration = function () {
			console.log(".:connectServerFireBase:. getVersionOrderConfiguration");
			var deferred = $q.defer();

			//Cargar configuración de pedidos

			let localVersionConfigPedidos = localStorage.getItem("versionConfigPedidos");
			if ($scope.configuracionesTienda && $scope.configuracionesTienda.versionConfigPedidos && $scope.configuracionesTienda.versionConfigPedidos == localVersionConfigPedidos) {
				console.log("Configuración de pedidos actualizada");
				let infoPedido = localStorage.getItem('infoPedido');
				if (infoPedido) {
					$rootScope.configurationOrderObj = JSON.parse(infoPedido);
				}
				deferred.resolve("Actualizado.");
			} else {

				var refExistDevice = firebase.database().ref("Tiendas/" + idTienda + "/configuraciones/configPedidos");
				refExistDevice.once("value", function (snapshot) {
					if (snapshot.exists()) {
						let dataConfig = snapshot.val();

						let arrayLec = {};
						if (dataConfig.cobroTarjeta) {
							if (dataConfig.lectores && Object.keys(dataConfig.lectores).length > 0) {
								let arrayL = Object.keys(dataConfig.lectores);
								for (let i = 0; i < arrayL.length; i++) {
									arrayLec[arrayL[i]] = true;
								}
							}
						}


						let objConfig = {
							active: dataConfig.status,
							costo: dataConfig.costoEnvio,
							arrayLectores: (dataConfig.cobroTarjeta && arrayLec) ? arrayLec : {},
							qPay: dataConfig.cobroTarjeta,
							tiempoEntrega: dataConfig.tiempoEntrega
						}
						if ($scope.configuracionesTienda && $scope.configuracionesTienda.versionConfigPedidos) {
							localStorage.setItem("versionConfigPedidos", $scope.configuracionesTienda.versionConfigPedidos);
						}
						localStorage.setItem('infoPedido', JSON.stringify(objConfig));
						$rootScope.configurationOrderObj = objConfig;
						deferred.resolve("Carga de variables globales exitosa.");
					}
					else {
						// error
						deferred.resolve("No fue posible actualizar");
					}
				});
			}

			return deferred.promise;
		}

		//Obtener catalogo de TA
		$rootScope.getVersionTA = function () {
			if ($scope.configuracionesGlobales && $scope.configuracionesGlobales.versionTA) {
				var fUpdateCatTA = function (versionTA) {
					$rootScope.updateTAcatalog(versionTA);
				}

				var versionTA = 0;
				var successVersion = function (tx, rs) {
					if (rs.rows.length > 0) {
						versionTA = rs.rows.item(0).versionTA;
						//Compara con la versión de firebase
						var flagTA = (versionTA !== String($scope.configuracionesGlobales.versionTA)) ? true : false;
						if (flagTA) {
							console.log("Se actualizan catálogos");
							fUpdateCatTA($scope.configuracionesGlobales.versionTA);
						}
					} else {//Sin registro en base de datos

					}
				};
				dbSql.makeInDB('select * from VersionInformation;', null, successVersion);
			}
		}

		// $scope.loading();
		//function para sync firebase
		$scope.getversionsync = function () {
			$rootScope.getVersionTelepeaje();
			$rootScope.getVersionPagoServicio();
			$rootScope.getVersionTA();
			var deferred = $q.defer();
			var arrayColumns = ["*"];
			var condition = "1 = 1 LIMIT 1";
			var arrayData = [];

			var functionSuccess = function (tx, rs) {
				var versionVentas = 0;
				var versionInventarios = -1;
				if (rs.rows.length > 0) {
					if (rs.rows.item(0).sincVersionVentas) {
						versionVentas = parseInt(rs.rows.item(0).sincVersionVentas);
					}
					if (rs.rows.item(0).sincVersionInventarios) {
						versionInventarios = parseInt(rs.rows.item(0).sincVersionInventarios);
					}
				}
				//Banderas de sincronización
				$scope.versionGlobalInventario = versionInventarios;
				$scope.versionGlobalVentas = versionVentas;
				//firebase inicio
				var ref = firebase.database().ref();
				//caundo sincVersionInventario ysincVersionVentas es differente de 0
				var syncObject = $firebaseObject(ref.child("Tiendas/" + idTienda + '/configuraciones/versionInventario/'));
				var syncObject2 = $firebaseObject(ref.child("Tiendas/" + idTienda + '/configuraciones/versionVentas/'));
				var syncObject_Inv = ref.child("Tiendas/" + idTienda + '/configuraciones/versionInventario/version');
				var syncObject_Vent = ref.child("Tiendas/" + idTienda + '/configuraciones/versionVentas/version');

				$scope.$watch('versionGlobalInventario', function (newVal, oldVal) {
					if (newVal !== oldVal && !$scope.bndChangeLocal) {
						$scope.downloadSalesInventory(true);
					} else {
						console.log("Else change version inventory", $scope.bndChangeLocal);
						$scope.bndChangeLocal = false;
					}
				});

				$scope.$watch('versionGlobalVentas', function (newVal, oldVal) {
					if (newVal !== oldVal && !$scope.bndChangeLocal) {
						$scope.downloadSalesInventory(true);
					} else {
						console.log("Else change version sales", $scope.bndChangeLocal);
						$scope.bndChangeLocal = false;
					}
				});
				syncObject_Vent.once('value', function (snap) {
					if (snap.val() == null) {
						syncObject_Vent.set(versionVentas);
					}
				});
				syncObject_Inv.once('value', function (snap) {
					if (snap.val() == null) {
						syncObject_Inv.set(versionInventarios);
					}
				});
				syncObject.$bindTo($scope, "versionGlobalInventario");
				syncObject2.$bindTo($scope, "versionGlobalVentas");
				deferred.resolve("Listener VersionInfo activado");
			}

			functionError = function (err) {
				deferred.reject("Error al consultar VersionInformation: ", err);
			}
			dbSql.selectRows("VersionInformation", arrayColumns, condition, arrayData, functionSuccess, functionError);
			return deferred.promise;
		}

		//Métodos que sube a firebase o guarda en DB dependiendo coneccion
		var isPullingFirebaseData = false;
		var versionSyncFBClientes = -1;
		var versionSyncFBVentas = -1;
		var versionSyncFBAbonos = -1;
		var versionSyncFBPromesasPago = -1;

		//Elimina datos de firebase
		$rootScope.eliminarDatos = function (type, idObject) {
			var idVersionInfo = -1;
			var firebaseURL = "Tiendas/" + idTienda;
			var firebaseURLMov = "Tiendas/" + idTienda + "/movimientoSync/";

			switch (type) {
				case "clientes": {
					idVersionInfo = 1;
					firebaseURL += "/clientes/";
					break;
				}
				case "ventas": {
					idVersionInfo = 2;
					firebaseURL += "/ventas/";
					break;
				}
				case "abonos": {
					idVersionInfo = 3;
					firebaseURL += "/abonos/";
					break;
				}
				case "promesasPago": {
					idVersionInfo = 4;
					firebaseURL += "/promesasPago/";
					break;
				}
			}

			var objSync = {
				type: type,
				id: idObject
			};
			var guardarSync = function () {
				var dataSync = {
					type: "Delete",
					timestamp: new Date().getTime(),
					object: JSON.stringify(objSync)
				};

				dbSql.insertRow("SyncEntryMoney", dataSync, successSaveFirebasePendingData);
			}
			var ref = firebase.database().ref();
			if ($rootScope.networkStatusConnection) {
				ref.child(firebaseURL + idObject).remove(function (error) {
					if (error) {
						//Si no se eliminó en firebase guarda en DB
						guardarSync();
					} else {
						//leer version y actualizar
						if (idVersionInfo != 2) {
							var date = new Date();
							var anio = date.getFullYear();
							var mes = date.getMonth() + 1;
							var dia = date.getDate();
							if (mes < 10) {
								mes = "0" + mes;
							}
							if (dia < 10) {
								dia = "0" + dia;
							}
							var objMovimientoSync = {
								fecha: firebase.database.ServerValue.TIMESTAMP,//anio+"-"+mes+"-"+dia,
								tipoOperacion: 2,
								origen: type,
								idOrigen: idObject
							}

							var idMovimientoFB = ref.child(firebaseURLMov).push().key;
							dbSql.makeInDB("update VersionInfoFb set valor = '" + (idMovimientoFB) + "' where versionId = 5;", [], function () {
								$scope.queryFBMovSync.off();
								var addMovSync = ref.child(firebaseURLMov + idMovimientoFB).set(objMovimientoSync, function (error) {
									$rootScope.iniciarListenerFBClientes;
									var refVersion = firebase.database().ref(firebaseURL + "/version").once("value", function (snapshot) {
										var version = ref.child(firebaseURL + "/version").set(snapshot.val() + 1);
										dbSql.makeInDB("update VersionInfoFb set valor = " + (snapshot.val() + 1) + " where versionId = " + idVersionInfo + ";", [], function () {
											console.log("version actualizada FB: " + (snapshot.val() + 1) + " de: " + idVersionInfo);
										});
									});
								});
							});
						}
						else {
							var refVersion = firebase.database().ref(firebaseURL + "/version").once("value", function (snapshot) {
								var version = ref.child(firebaseURL + "/version").set(snapshot.val() + 1);
								dbSql.makeInDB("update VersionInfoFb set valor = " + (snapshot.val() + 1) + " where versionId = " + idVersionInfo + ";", [], function () {
									console.log("version actualizada FB: " + (snapshot.val() + 1) + " de: " + idVersionInfo);
								});
							});
						}
					}
				});
				console.log("successFirebase");
			} else {
				guardarSync();
			}
		};

		$rootScope.syncReenvioComprobante = function (deferred = null) {
			if (deferred == null)
				deferred = $q.defer();
			var functionReenvioSuccess = function (tx, rs) {
				if (dbSql != null) {
					console.log("entra reenvio", rs, rs.rows.length);
					if (rs.rows.length > 0) {
						var functionReenvioFB = function (tx2, rs2) {
							console.log("inicia guardado FB", rs2);
							if ($rootScope.networkStatusConnection) {
								var arrayReenvio = [];
								for (i = 0; i < rs2.rows.length; i++) {
									dataReenvio = {
										tipo: rs2.rows.item(i).tipo,
										data: rs2.rows.item(i).data,
										dataTPV: rs2.rows.item(i).dataTPV,
										fecha: rs2.rows.item(i).fecha,
										movilId: rs2.rows.item(i).movilId
									}
									arrayReenvio.push(dataReenvio);
								}
								firebase.database().ref("Tiendas/" + idTienda + "/reenvioComprobante/" + rs2.rows.item(0).idVenta).set(arrayReenvio);
								var datasTest = {
									"enviado": "true"
								};
								var arrayCondition = ["idVenta = ?"];
								var arrayDataCondition = [rs2.rows.item(0).idVenta];
								var functionSuccessUpdate = function (tx, rs) {
									console.log("reenvio comprobante exitoso");
								};

								dbSql.updateRows("tb_reenvio_comprobante", datasTest, arrayCondition, arrayDataCondition, functionSuccessUpdate);
								$rootScope.syncReenvioComprobante(deferred);
							}
							else {
								deferred.reject("Sin concexion a internet para sincronizar reenvioComprobante");
							}
						}
						let functionError = function (err) {
							deferred.reject("No se pudo seleccionar tb_reenvio_comprobante");
						}
						dbSql.makeInDB('SELECT * FROM tb_reenvio_comprobante where idVenta = "' + rs.rows.item(0).idVenta + '" and enviado = "false"', [], functionReenvioFB, functionError);
					}
					else {
						console.log("Proceso Grupal Reenvio de comprobantes sincronizado exitosamente");
						deferred.resolve("Reenvio de comprobantes sincronizado exitosamente");
					}
				}
			}

			var functionError = function (err) {
				deferred.reject("No se pudo seleccionar tb_reenvio_comprobante");
			}
			dbSql.makeInDB('SELECT * FROM tb_reenvio_comprobante where enviado = "false" limit 1', [], functionReenvioSuccess, functionError);
			if (deferred == null)
				return deferred.promise;
		}

		//Activa Modal Cambio de Contraseña Periodico
		$rootScope.verificaPassPeriodico = function () {
			if (!infoService.usuarioCajero) {
				let functionModalPass = function () {
					$rootScope.blockBackkeyDown = true;
					$rootScope.viewPassPeriodico = false;
					$('#passwordPeriodico').modal({ backdrop: 'static', keyboard: false, closeOnEscape: false }).on('hidden.bs.modal', function () {
						$rootScope.blockBackkeyDown = false;
					});
				}
				var refPassPeriodico = firebase.database().ref("configuraciones/EyPagoPos/sesiones");
				refPassPeriodico.once("value", function (snapshot) {
					if (snapshot.exists()) {
						let configSesion = snapshot.val();
						if (configSesion.status) {
							let sumaDias = configSesion.cambioContrasenia;
							var refExistDevice = firebase.database().ref("Tiendas/" + idTienda + "/configuraciones/sesiones");
							refExistDevice.once("value", function (snapshot) {
								if (snapshot.exists()) {
									let dataSesion = snapshot.val();
									if (dataSesion.status) {
										if (dataSesion.fechaCambioContrasenia) {
											let arrayFechaSesion = dataSesion.fechaCambioContrasenia.split("-");
											let fechaSesion = new Date(arrayFechaSesion[0], arrayFechaSesion[1] - 1, arrayFechaSesion[2])
											let fechaPeriodo = $recursosVM.sumaDiasDate(fechaSesion, sumaDias);

											if (fechaPeriodo <= new Date()) {
												functionModalPass();
											}
											else {
												$scope.ejecutaProcesoModal();
											}
										}
										else {
											functionModalPass();
										}
									}
									else {
										$scope.ejecutaProcesoModal();
									}
								}
								else {
									$scope.ejecutaProcesoModal();
								}
							});
						}
						else {
							$scope.ejecutaProcesoModal();
						}
					}
					else {
						$scope.ejecutaProcesoModal();
					}
				});
			}
			else {
				$scope.ejecutaProcesoModal();
			}
		}

		$scope.viewReglasPass = false;
		$scope.checkPasswordReglas = function () {
			if (!$rootScope.servicePassPeriodico.nuevo) {
				$scope.viewReglasPass = false;
				return;
			}
			$scope.viewReglasPass = true;
			if (/\s/.test($rootScope.servicePassPeriodico.nuevo)) {
				$scope.regla1 = false;
				$scope.srcRegla1 = 'img/general/home/reglaError.svg';
			}
			else {
				$scope.regla1 = true;
				$scope.srcRegla1 = 'img/general/home/reglaSuccess.svg';
			}

			if (!$rootScope.servicePassPeriodico.nuevo || $rootScope.servicePassPeriodico.nuevo.length < 6) {
				$scope.regla2 = false;
				$scope.srcRegla2 = 'img/general/home/reglaError.svg';
			}
			else {
				$scope.regla2 = true;
				$scope.srcRegla2 = 'img/general/home/reglaSuccess.svg';
			}

			if (!$Validate.tieneNumero($rootScope.servicePassPeriodico.nuevo) || !$Validate.tieneLetras($rootScope.servicePassPeriodico.nuevo)) {
				$scope.regla3 = false;
				$scope.srcRegla3 = 'img/general/home/reglaError.svg';
			}
			else {
				$scope.regla3 = true;
				$scope.srcRegla3 = 'img/general/home/reglaSuccess.svg';
			}
		}

		$scope.validaContraseña = function () {
			if (!$rootScope.servicePassPeriodico.actual || $rootScope.servicePassPeriodico.actual.length < 6) {
				$scope.messageShow('<strong>¡Error!</strong> Contraseña actual incorrecto');
				return false;
			}

			if (!$rootScope.servicePassPeriodico.nuevo || $rootScope.servicePassPeriodico.nuevo.length < 6) {
				$scope.messageShow('<strong>¡Error!</strong> Contraseña nueva incorrecto');
				return false;
			}

			if ($rootScope.servicePassPeriodico.confirm != $rootScope.servicePassPeriodico.nuevo) {
				$scope.messageShow('<strong>¡Error!</strong> La confirmación de contraseña es incorrecta');
				return false;
			}

			if ($rootScope.servicePassPeriodico.confirm != $rootScope.servicePassPeriodico.nuevo) {
				$scope.messageShow('<strong>¡Error!</strong> La confirmación de contraseña es incorrecta');
				return false;
			}

			if (/\s/.test($rootScope.servicePassPeriodico.nuevo)) {
				$scope.messageShow('<strong>¡Error!</strong> No se permiten espacios en blanco');
				return false;
			}

			if (!$Validate.tieneLetras($rootScope.servicePassPeriodico.nuevo)) {
				$scope.messageShow('<strong>¡Error!</strong> La contraseña debe contener minimo una letra');
				return false;
			}

			if (!$Validate.tieneNumero($rootScope.servicePassPeriodico.nuevo)) {
				$scope.messageShow('<strong>¡Error!</strong> La contraseña debe contener minimo un número');
				return false;
			}

			return true;
		}

		//Cambio de contraseña passwordPeriodico
		$rootScope.sendservicePassPeriodico = function () {
			if (!$scope.validaContraseña()) {
				return;
			}
			$(".download_text").html("Guardando información...");
			$('#modalLoading').modal('show');

			var objectPapams = {
				"IdUsuario": infoService.idUsuarioOrigen,
				"IdDisp": infoService.macAddress,
				"idApp": idAppMovil,
				"IdOperacion": "8",
				"Cifrado": true,
				"AppVersion": versionApp
			};

			var objectCont = {
				"idTienda": idTienda,
				"type": "UPS",
				"valorAnterior": $rootScope.servicePassPeriodico.actual,
				"valorActual": $rootScope.servicePassPeriodico.nuevo
			};

			var fSuccess = function (dataEncripted) {
				var objectRequestRegister = {
					"request": {
						"param": dataEncripted[0],
						"cont": dataEncripted[1],
						"@xmlns": "http://xml.netbeans.org/schema/entryEditRegistro"
					}
				};

				var successServicePassword = function (objService) {
					//Verificar error en el servicio
					if (objService.response.error && objService.response.error != "false") {
						$scope.messageShow('<strong>¡Error ' + objService.response.idError + '!</strong> ' + objService.response.msg);
						//console.log("Se va a cerrar la capa gris por 8116");
						$('#modalLoading').modal('hide');
					} else {
						//console.log("Se va a cerrar la capa gris por 8119");
						$('#passwordPeriodico').modal('hide');
						$('#modalLoading').modal('hide');
						let dataDevice = [];
						dataDevice[infoService.idUsuarioOrigen] = $recursosVM.formatDatetoString(new Date(), 'yyyy-mm-dd hh:mm:ss');
						let dataSesion = {
							fechaCambioContrasenia: $recursosVM.formatDatetoString(new Date(), 'yyyy-mm-dd'),
							appd00: {
								devices: dataDevice
							}
						}
						firebase.database().ref("Tiendas/" + idTienda + "/configuraciones/sesiones").update(dataSesion);
						$scope.messageShow("Contraseña modificada correctamente");
						$scope.ejecutaProcesoModal();
					} //Fin ELSE objService.response.error
				}; //Fin Function successService

				var failFunctionServerR = function (msg) {
					if (msg)
						$scope.messageShow(msg);
					$scope.ejecutaProcesoModal();
				};
				servicioPOSTEditRegistro(JSON.stringify(objectRequestRegister), successServicePassword, failFunctionServerR, "Cambio de Password");
			};

			var failFunction = function () {
				$scope.messageShow('<strong>¡Error!</strong> No se logro procesar los datos.');
				//console.log("Se va a cerrar la capa gris por 8146");
				$('#cambioPassword').modal('hide');
				$('#modalLoading').modal('hide');
				$scope.ejecutaProcesoModal();
			};

			encriptarThread([JSON.stringify(objectPapams), JSON.stringify(objectCont)], fSuccess, failFunction);
		}

		//Función para subir transaccion a Firebase
		$scope.saveTransaccionBySync = function (file, objectToSync) {
			var ref = firebase.database().ref();
			var uploadTask = ref.child("Tiendas/" + idTienda + '/transaccion/').push(file, function (err) {
				if (!err) {
					var condition = "object = ? and type = ?";
					var arraydataCond = [objectToSync.object, objectToSync.type];
					dbSql.deleteRow("SyncEntryMoney", condition, arraydataCond, function () {
						console.log("Sync y Delete transacción in DB");
					}, function () {
						$scope.messageShow("<strong>Error en el reporte de la transacción, es necesario que se ponga en contacto con soporte para no tener problemas en su corte de caja.", 6500);
					});
				}
			});
		}

		//Sube datos a firebase recibiendo un objeto y tipo, idCliente solo para fecha promesa
		$rootScope.subirDatos = function (object, type, idObject, update = false) {
			var idVersionInfo = -1;
			var firebaseURL = "Tiendas/" + idTienda;
			var firebaseURLMov = "Tiendas/" + idTienda + "/movimientoSync/";

			switch (type) {
				case "clientes": {
					$rootScope.idClienteActual = idObject;
					idVersionInfo = 1;
					firebaseURL += "/clientes/";
					break;
				}
				case "ventas": {
					$rootScope.idVentaActual = idObject;
					idVersionInfo = 2;
					firebaseURL += "/ventas/";
					break;
				}
				case "abonos": {
					$rootScope.idAbonoActual = idObject;
					idVersionInfo = 3;
					firebaseURL += "/abonos/";
					break;
				}
				case "promesasPago": {
					$rootScope.idFechaPromesaActual = idObject;
					idVersionInfo = 4;
					firebaseURL += "/promesasPago/";
					break;
				}
			}

			var objSync = {
				id: idObject,
				obj: object
			};
			var guardarSync = function () {
				var dataSync = {
					type: type,
					timestamp: new Date().getTime(),
					object: JSON.stringify(objSync)
				};

				dbSql.insertRow("SyncEntryMoney", dataSync, successSaveFirebasePendingData);
			}
			var ref = firebase.database().ref();
			if ($rootScope.networkStatusConnection) {
				if (update) {
					var uploadTask = ref.child(firebaseURL + idObject).update(object, function (error) {
						if (error) {
							//Si no se suió a firebase guarda en DB
							guardarSync();
						} else {
							//leer version y actualizar
							if (idVersionInfo != 2) {
								var objMovimientoSync = {
									fecha: firebase.database.ServerValue.TIMESTAMP,//anio+"-"+mes+"-"+dia+" "+hora+":"+minutos+":"+segundos,
									tipoOperacion: (update) ? 3 : 1,
									origen: type,
									idOrigen: idObject,
									data: object
								}
								var idMovimientoFB = ref.child(firebaseURLMov).push().key;
								dbSql.makeInDB("update VersionInfoFb set valor = '" + (idMovimientoFB) + "' where versionId = 5;", [], function () {
									var addMovSync = ref.child(firebaseURLMov + idMovimientoFB).set(objMovimientoSync, function (error) {

									});
								});

								var refVersion = firebase.database().ref(firebaseURL + "/version").once("value", function (snapshot) {
									versionUpdate = 1;
									if (snapshot.exists()) {
										versionUpdate = snapshot.val();
									}

									var version = ref.child(firebaseURL + "/version").set(versionUpdate + 1);
									dbSql.makeInDB("update VersionInfoFb set valor = " + (versionUpdate + 1) + " where versionId = " + idVersionInfo + ";", [], function () {
										console.log("version actualizada FB: " + (versionUpdate + 1) + " de: " + idVersionInfo);
										if (idVersionInfo == 3) {
											dbSql.makeInDB("update VersionInfoFb set valor = '" + (object.fecha) + "' where versionId = 6", [], function () {
												console.log("ultima fecha sync abonos actualizada FB: " + (object.fecha));
											});
										}
									});
								});
							}
							else {
								var refVersion = firebase.database().ref(firebaseURL + "/version").once("value", function (snapshot) {
									var version = ref.child(firebaseURL + "/version").set(snapshot.val() + 1);
									dbSql.makeInDB("update VersionInfoFb set valor = " + (snapshot.val() + 1) + " where versionId = " + idVersionInfo + ";", [], function () {
										console.log("version actualizada FB: " + (snapshot.val() + 1) + " de: " + idVersionInfo);
									});
								});
							}
						}
					});
				}
				else {
					var uploadTask = ref.child(firebaseURL + idObject).set(object, function (error) {
						if (error) {
							//Si no se suió a firebase guarda en DB
							guardarSync();
						} else {
							//leer version y actualizar
							if (idVersionInfo != 2) {
								var objMovimientoSync = {
									fecha: firebase.database.ServerValue.TIMESTAMP,//anio+"-"+mes+"-"+dia+" "+hora+":"+minutos+":"+segundos,
									tipoOperacion: (update) ? 3 : 1,
									origen: type,
									idOrigen: idObject,
									data: object
								}
								var idMovimientoFB = ref.child(firebaseURLMov).push().key;
								dbSql.makeInDB("update VersionInfoFb set valor = '" + (objMovimientoSync.fecha) + "' where versionId = 5;", [], function () {
									console.log("version actualizada FB: " + (idMovimientoFB) + " de: " + idVersionInfo);
									var addMovSync = ref.child(firebaseURLMov + idMovimientoFB).set(objMovimientoSync, function (error) {

									});
								});

								var refVersion = firebase.database().ref(firebaseURL + "/version").once("value", function (snapshot) {
									versionUpdate = 1;
									if (snapshot.exists()) {
										versionUpdate = snapshot.val();
									}

									var version = ref.child(firebaseURL + "/version").set(versionUpdate + 1);
									dbSql.makeInDB("update VersionInfoFb set valor = " + (versionUpdate + 1) + " where versionId = " + idVersionInfo + ";", [], function () {
										console.log("version actualizada FB: " + (versionUpdate + 1) + " de: " + idVersionInfo);
										if (idVersionInfo == 3) {
											dbSql.makeInDB("update VersionInfoFb set valor = '" + (object.fecha) + "' where versionId = 6", [], function () {
												console.log("ultima fecha sync abonos actualizada FB: " + (object.fecha));
											});
										}
									});
								});
							}
							else {
								var refVersion = firebase.database().ref(firebaseURL + "/version").once("value", function (snapshot) {
									var version = ref.child(firebaseURL + "/version").set(snapshot.val() + 1);
									dbSql.makeInDB("update VersionInfoFb set valor = " + (snapshot.val() + 1) + " where versionId = " + idVersionInfo + ";", [], function () {
										console.log("version actualizada FB: " + (snapshot.val() + 1) + " de: " + idVersionInfo);
									});
								});
							}
						}
					});
				}
				console.log("successFirebase");
			} else {
				guardarSync();
			}
		};
		var successSaveFirebasePendingData = function () {
			console.log("sin connexion datos guardados");
		};

   /**/ $rootScope.updateClientFbVersion = function () {
			var firebaseURL = "Tiendas/" + idTienda + "/clientes/";

			var updateVersionFBClientes = firebase.database().ref(firebaseURL + "/version");
			updateVersionFBClientes.transaction(function (currentRank) {
				return currentRank + 1;
			});



			var refC = firebase.database().ref(firebaseURL);
			refC.once("value", function (snapshot) {
				var clientesNuevos = [];
				snapshot.forEach(function (urlSnapshot) {
					var data = urlSnapshot.val();
					if (data > 0) {
						console.log("routing", "data!");
					} else {
						var lealtad = false;
						if (data.lealtad) {
							lealtad = true;
						}
						var cliente = {
							idCliente: urlSnapshot.getKey(),
							nombre: data.nombre,
							apPaterno: data.ap_paterno,
							apMaterno: data.ap_materno,
							alias: data.alias,
							estatus: data.estatus + "",
							email: data.email,
							credito: data.credito,
							ultimoPago: data.ultimoPago,
							lealtad: lealtad,
							idShopper: data.id_shopper + "",
							sexo: data.sexo,
							fechaAltaLealtad: data.fecha_alta_lealtad,
							telefonoUno: data.telefonoUno,
							direccion: data.direccion,
							fecha_nacimiento: (data.fecha_nacimiento) ? data.fecha_nacimiento : '',
							total: data.total
						};

						clientesNuevos.push(cliente);
					}
					//dblSql.makeInDB("DELETE from tb_clientes where versionId = " + idTable,[],null);
					dbSql.deleteRow("tb_clientes", "idCliente = '" + urlSnapshot.getKey() + "'", [], null, null);
				});

				dbSql.insertArrayRows("tb_clientes", clientesNuevos, null);
			});
		};

		//Listeners Firebase para clientes y fiados
		$rootScope.idFechaPromesaActual = -1;
		$rootScope.idClienteActual = -1;
		$rootScope.idAbonoActual = -1;
		var fechaPromesaListFB = [];
		var clientesListFB = [];
		var abonosListFB = [];
		var fechaPromesaDelete = null;
		var clienteDelete = null;
		var abonoDelete = null;
		var primeraSyncFB = true;
		var primeraSyncClienteFB = true;
		var primeraSyncAbonoFB = true;
		$scope.arrayMovSync = {};
		$scope.listenerOcupado = false;

		/////////////
		//SKU RETOS//
		/////////////
		$rootScope.prodRetos = [];
		$rootScope.carrierRetos = [];
		$rootScope.retosDetalle = [];

		$rootScope.iniciarListenerFBretos = function (tiendaID) {
			var deferred = $q.defer();
			console.log("iniciarListenerFBretos");

			if ($rootScope.networkStatusConnection) {
				var updateTBretos = function () {

					//Función que llena la tabla de Retoss y Retos Detalle
					var syncRetosDB = function () {
						console.log("Actualizar tabla de Retos.");
						$rootScope.retosDetalle.forEach(function (retoD) {
							dbSql.makeInDB("INSERT INTO tb_retos (id_reto,nombre,fecha_inicio,fecha_fin,oferd_id) values ('" + retoD.key + "','" + retoD.descripcion + "','" + retoD.fechaInicio + "','" + retoD.fechaFin + "'," + retoD.oferId + ");", [], null);
							for (var skuPosition = 0; skuPosition < retoD.sku.length; skuPosition++) {
								var skuReto = retoD.sku[skuPosition];
								if (skuReto != "" && skuReto != null) {
									var objReto = {
										'idReto': retoD.key,
										'sku': skuReto
									};
									$rootScope.prodRetos.push(objReto);
									dbSql.makeInDB("INSERT INTO tb_retos_detalle (id_reto,prod_id,codigo_barras) values ('" + retoD.key + "'," + retoD.prodId[0] + ",'" + skuReto + "');", [], null);
								}
							}
						});	//console.log('$rootScope.prodRetos',$rootScope.prodRetos);
						deferred.resolve("Carga de retos exitoso");
					}
					var syncRetosDBError = function () {
						deferred.reject("Elimar tb_retos", err);
					}
					//Borra la tabla de retos y retos detalle
					dbSql.makeInDB("DELETE FROM tb_retos;", [], function () { dbSql.makeInDB("DELETE FROM tb_retos_detalle;", [], syncRetosDB); });
				};

				var ref = firebase.database().ref("Tiendas/" + tiendaID + "/retos/");
				ref.on('value', function (snapshot) {
					if ($rootScope.prodRetos.length == 0 && snapshot.exists()) {
						//$scope.skuRetos=[];//TODO validar
						var retos = snapshot.val();

						console.log("retos", retos);

						var keys = Object.keys(retos);
						for (var i = 0; i < keys.length; i++) {

							console.log("retos i", i);

							var reto = retos[keys[i]];
							reto.key = keys[i];

							console.log("reto", reto);

							if (reto.activo && reto.aceptado && reto.status < 3 && reto.tipoReto == 3) {
								var dateFormat = new Date();
								var fechaInicio = reto.fechaInicio;
								var fi = fechaInicio.split('-');
								fechaInicio = new Date(fi[0], fi[1] - 1, fi[2]);
								var fechaFin = reto.fechaFin;
								var ff = fechaFin.split('-');
								fechaFin = new Date(ff[0], ff[1] - 1, ff[2]);
								if (fechaInicio <= dateFormat && fechaFin >= dateFormat) {

									if (reto.carrier != null && reto.carrier != "" && reto.carrier) {
										reto.carrier.forEach(function (carrier) {
											var carrierReto = {
												'idReto': reto.key,
												'carrier': carrier
											};
											$rootScope.carrierRetos.push(carrierReto);
										});
									}

									if (typeof reto.sku != "undefined" && reto.sku != null) {
										console.log("reto.sku.length", reto.sku.length);
										$rootScope.retosDetalle.push(reto);
									}

								}
							}
						}
						console.log('$rootScope.carrierRetos', $rootScope.carrierRetos);
						updateTBretos();
					}
					else {
						deferred.resolve("No hay retos por sincronizar");
					}
				});
			} else { //Offline --> llena $rootScope.prodRetos con el contenido de la tabla de retos detalle.
				var arrayColumns = ["*"];
				dbSql.selectRows("tb_retos_detalle", arrayColumns, "", [], function (tx, rx) {
					if (rx.rows.length > 0) {
						for (productosRetosPosition = 0; productosRetosPosition < rx.rows.length; productosRetosPosition++) {
							var objReto = {
								'idReto': rx.rows[productosRetosPosition].id_reto,
								'sku': rx.rows[productosRetosPosition].codigo_barras
							};
							//$rootScope.prodRetos contiene los id de Reto y SKUs para mostrar el indicador y avance en el modulod e Ventas.
							$rootScope.prodRetos.push(objReto);
							deferred.resolve("Carga de retos exitoso sin internet");
						}
					}
				},
					function (err) {
						deferred.reject("Error al consultar retos sin internet", err);
					});
			}
			return deferred.promise;
		};

		/////////////////////
		//CREDENCIALES AWS//
		///////////////////
		$rootScope.getAWS = function (tiendaID) {
			var deferred = $q.defer();
			console.log("getAWS");

			var desencriptarAccesosSuccess = function (respArray, accesoS3) {
				s3Config = {
					'accessKeyId': respArray[0],
					'secretAccessKey': respArray[1],
					'bucket': accesoS3.bucket,
					'url': accesoS3.url,
					'urlRetos': accesoS3.urlRetos
				};
				deferred.resolve("Carga de credenciales exitosa");
			};

			var fErrorD = function (err) {
				deferred.reject("Error al desencriptar credenciales", err);
			};

			var updateAWS = function (accesoS3) {
				dbSql.makeInDB("INSERT INTO tb_accesos (accessKeyId,secretAccessKey,bucket,url,urlRetos) values ('" + accesoS3.accessKeyId + "','" + accesoS3.secretAccessKey + "','" + accesoS3.bucket + "','" + accesoS3.url + "','" + accesoS3.urlModulo.urlRetos + "');", [], null);
				var arrayData = [accesoS3.accessKeyId, accesoS3.secretAccessKey];
				desencriptarThread(arrayData, desencriptarAccesosSuccess, fErrorD, accesoS3);
			};

			dbSql.selectRows("tb_accesos", ["*"], "", [], function (tx, rx) {
				if (rx.rows.length > 0) {
					var accesoS3 = rx.rows.item(0);
					var arrayData = [accesoS3.accessKeyId, accesoS3.secretAccessKey];
					desencriptarThread(arrayData, desencriptarAccesosSuccess, fErrorD, accesoS3);
				} else if ($rootScope.networkStatusConnection) {
					var nodoAccesoS3 = (device.platform == "Android" || device.platform == "android") ? "configuraciones/accesoS3/" : "configuraciones/appd00iOS/accesoS3/";
					var ref = firebase.database().ref(nodoAccesoS3);
					ref.once('value', function (snapshot) {
						if (snapshot.exists()) {
							var accesoS3 = snapshot.val();
							accesoS3.urlRetos = accesoS3.urlModulo.urlRetos;
							updateAWS(accesoS3);
						} else {
							deferred.resolve("No hay credenciales S3.");
						}
					});
				} else {
					deferred.resolve("Error al consultar credenciales sin internet. No hay credenciales S3.");
				}
			},
				function (err) {
					deferred.reject("Error al consultar credenciales sin internet", err);
				});

			return deferred.promise;
		};

		/*Consulta si el módulo de comprarLector esta habilitado*/
		$rootScope.compraLectorFlag = false;
		$rootScope.planesTelcelFlag = false;
		$rootScope.redSocialFlag = false;
		$rootScope.barabarasFlag = false;
		$rootScope.ofertasFlag = localStorage.getItem("ofertasFlag");//Bandera para identificar si se debe mostrar el módulo de ofertas
		$rootScope.retosFlag = localStorage.getItem("retosFlag");//Bandera para identificar si se debe mostrar el módulo de retos	
		$rootScope.creditosFlag = false;
		$rootScope.youtubeFlag = false;
		$rootScope.notificacionesFlag = false;
		$rootScope.pedidos = false;
		$rootScope.invitacion = false;
		$rootScope.telepeajeFlag = localStorage.getItem("telepeajeFlag");//Bandera para identificar si se debe mostrar el módulo de telepeaje

		$rootScope.getModulosFlag = function () {
			var deferred = $q.defer();

			if ($scope.configuracionesGlobales) {
				$rootScope.compraLectorFlag = $scope.configuracionesGlobales.compraLector;
				$rootScope.planesTelcelFlag = $scope.configuracionesGlobales.planesTelcel;
				$rootScope.redSocialFlag = $scope.configuracionesGlobales.redSocial;
				$rootScope.barabarasFlag = $scope.configuracionesGlobales.barabaras;
				$rootScope.creditosFlag = $scope.configuracionesGlobales.creditos;
				$rootScope.youtubeFlag = $scope.configuracionesGlobales.youtube;
				$rootScope.pedidos = ($scope.configuracionesGlobales.pedidos || ($scope.configuracionesTienda && $scope.configuracionesTienda.pedidos)) ? true : false;
				$rootScope.invitacion = $scope.configuracionesGlobales.invitacion;
				$rootScope.notificacionesFlag = $scope.configuracionesGlobales.notificacion;
				//SE VALIDA OFERTAS
				if ($scope.configuracionesGlobales.ofertas) {
					$rootScope.ofertasFlag = true;
					localStorage.setItem("ofertasFlag", true);
				} else {
					$rootScope.ofertasFlag = false;
					localStorage.setItem("ofertasFlag", false);
				}
				//SE VALIDAN RETOS					 
				if ($scope.configuracionesGlobales.retos) {
					$rootScope.retosFlag = true;
					localStorage.setItem("retosFlag", true);
				} else {
					$rootScope.retosFlag = false;
					localStorage.setItem("retosFlag", false);
				}
				//SE VALIDA TELEPEAJE					 
				if ($scope.configuracionesGlobales.telepeaje) {
					$rootScope.telepeajeFlag = true;
					localStorage.setItem("telepeajeFlag", true);
				} else {
					$rootScope.telepeajeFlag = false;
					localStorage.setItem("telepeajeFlag", false);
				}

				if (!$rootScope.$$phase) $rootScope.$apply();
				if (!$scope.$$phase) $scope.$apply();

				console.log('$rootScope.compraLectorFlag', $rootScope.compraLectorFlag);
				console.log('$rootScope.planesTelcelFlag', $rootScope.planesTelcelFlag);
			}
			console.log("Proceso Grupal Se a inciacilizado bandera compra lector Qpay");
			deferred.resolve("Se a inciacilizado bandera compra lector Qpay");

			return deferred.promise;
		}

		/* OBTIENE EL DETALLE DE VERSION */
		$rootScope.getDetalleVersion = function (version) {
			var deferred = $q.defer();
			firebase.database().ref("configuraciones/detalleVersion/" + version.replace(/[.]/g, '') + "/cambios").once('value', function (snap) {
				if (snap.exists()) {
					deferred.resolve(snap.val());
				} else {
					deferred.reject("No fue posible obtener el detalle de versión.");
				}
			});
			return deferred.promise;
		}

		/*Consulta nombre de tienda*/
		$rootScope.getNombreMacario = function () {
			var deferred = $q.defer();
			firebase.database().ref("perfiles/" + idTienda + "/bienvenidoPerfil/nombreTienda").once('value', function (snap) {
				if (snap.val() != null && snap.val() != $rootScope.nombreMacario)
					$rootScope.updateNombreMacario(snap.val());
				console.log("Proceso Info Principal Carga de nombre macario");
				deferred.resolve("Carga de nombre macario exitoso");
			});
			//Se agrega esta petición para obtener el estado de la tienda
			firebase.database().ref("perfiles/" + idTienda + "/ubicacion").once('value', function (snap) {
				if (snap.val() != null)
					infoService.ubicacion = snap.val();
				console.log("Proceso Info Principal Carga del estado");
			});

			//Se agrega esta petición para obtener la configuración del QPS de QPay
			$rootScope.configQPayQPS = {};
			firebase.database().ref("configuraciones/qpay/qps").once('value', function (snap) {
				if (snap.val() != null)
					$rootScope.configQPayQPS = snap.val();
				console.log("Proceso Info Principal Carga del QPS QPay");
			});

			return deferred.promise;
		};

		/*Consulta Online/offline mode*/
		/*$rootScope.getMode = function(){
			var deferred = $q.defer();
			if($rootScope.networkStatusConnection)
			{
				firebase.database().ref("configuraciones/appd00/modoOffline").once('value', function(snap){
					if (snap.exists()){
						$rootScope.offlineMode = snap.val();
					}
					console.log("Proceso Info Principal Carga de Modo online/offline"+$rootScope.offlineMode);
					deferred.resolve("Carga de modo online/offline");
				});
			}else{
				deferred.resolve("Carga de modo online/offline");
			}
	
			return deferred.promise;
		};*/

		/*Consulta configME*/
		$rootScope.activeME = function () {
			var deferred = $q.defer();
			if ($rootScope.networkStatusConnection) {
				//Se agrega esta petición para obtener la configuración de ME
				firebase.database().ref("configuraciones/EyPagoPos/monederoElectronico").once('value', function (snap) {
					if (snap.exists()) {
						$rootScope.configME = snap.val();
						localStorage.setItem("configME", JSON.stringify(snap.val()));
						if (!$scope.$$phase) $scope.$apply();
					}
					console.log("Proceso Info Principal Carga de configME" + $rootScope.configME);
					deferred.resolve("Carga de configME");
				});
			} else {
				$rootScope.configME = JSON.parse(localStorage.getItem("configME"));
				if (!$scope.$$phase) $scope.$apply();
				deferred.resolve("Carga de configME");
			}

			return deferred.promise;
		};

		/*Consulta suscripción*/
		var fechaUltConsultaSuscripcion = null;
		var consultaSuscripcionEnProceso = false;
		$rootScope.getSubscription = function () {
			var deferred = $q.defer();

			//Valida peticion en proceso
			if (!consultaSuscripcionEnProceso) {
				//Valida tiempo de ejecucion
				var tiempoSuscripcion = 60 * 60 * 1000;
				var ejecutaSuscripcion = false;
				if (!fechaUltConsultaSuscripcion) {//Primera ejecucion
					ejecutaSuscripcion = true;
				} else if (new Date().getTime() - fechaUltConsultaSuscripcion > tiempoSuscripcion) {//Mayor al tiempo
					ejecutaSuscripcion = true;
				}

				if (ejecutaSuscripcion) {
					consultaSuscripcionEnProceso = true;
					if ($rootScope.networkStatusConnection) {
						//Se agrega esta petición para obtener la configuración de suscripción
						firebase.database().ref("Tiendas/" + idTienda + "/suscripcion").once('value', function (snap) {
							if (snap.exists()) {
								infoService.suscripcion = snap.val();
								localStorage.setItem("suscripcion", JSON.stringify(snap.val()));
								fechaUltConsultaSuscripcion = new Date().getTime();
							}
							console.log("Proceso Info Principal Carga de suscripción");
							$rootScope.getValidateSubscription();
							consultaSuscripcionEnProceso = false;
							deferred.resolve("Carga de suscripcion");
						});

						//Se agrega validación de la versión
						if (idTienda && $scope.checkInicialUpdate) {
							$scope.updateAvailableCheck();
						}
					} else {
						infoService.suscripcion = JSON.parse(localStorage.getItem("suscripcion"));
						console.log("Proceso Info Principal Carga de suscripción");
						$rootScope.getValidateSubscription();
						consultaSuscripcionEnProceso = false;
						deferred.resolve("Carga de suscripcion");
					}
				}
			}

			return deferred.promise;
		};
		/*Validar suscripción*/
		$rootScope.getValidateSubscription = function () {
			if (infoService.suscripcion) {
				$rootScope.suscripcionVigente = !(new Date(infoService.suscripcion.finSuscripcion).getTime() < new Date().getTime());
				//Validar si es necesario mostrar la modal de renovación
				if (infoService.suscripcion.verModalRenovacion && infoService.suscripcion.esVigente && !(new Date(infoService.suscripcion.finSuscripcion).getTime() < new Date().getTime())) {
					$location.path("/suscripcion_vigencia");
				} else if (!infoService.suscripcion.esVigente) {
					infoService.suscripcion.esVigente = false;
				} else if (new Date(infoService.suscripcion.finSuscripcion).getTime() < new Date().getTime()) {
					infoService.suscripcion.esVigente = new Date(infoService.suscripcion.finSuscripcion).getTime() < new Date().getTime() ? false : true;
				}
			} else {
				infoService.suscripcion = {
					'esVigente': true
				};
				$rootScope.suscripcionVigente = true;
				$rootScope.verSuscripcion = false;
			}
		}

		/*Actualiza el nombre de la tiendda en BD */
		$rootScope.updateNombreMacario = function (nuevoNombreTienda) {

			var fSuccess = function (respArray) {
				datasTest = {
					establecimiento: respArray[0]
				};
				var arrayCondition = ["openSession = ?"];
				var arrayDataCondition = [true];

				var functionSuccessSaveSession = function () {
					$rootScope.nombreMacario = nuevoNombreTienda;
					if (!$rootScope.$$phase) $rootScope.$apply();
					console.log('$rootScope.nombreMacario', $rootScope.nombreMacario);
				};
				dbSql.updateRows("tb_tiendas_usuario", datasTest, arrayCondition, arrayDataCondition, functionSuccessSaveSession);
			};

			var fError = function (contEncripter) {
				console.log('¡Error getNombreMacario! No se logro procesar los datos. ');
			};

			var arrayData = [nuevoNombreTienda];
			encriptarThread(arrayData, fSuccess, fError);
		};

		//////////////////
		//DISTRIBUIDORES//
		//////////////////
		$rootScope.distribuidores = [];

		$rootScope.iniciarListenerFBdistribuidores = function () {
			var deferred = $q.defer();
			if ($rootScope.networkStatusConnection) {
				var updateTBdistribuidores = function () {

					//Función que llena la tabla de Distribuidores
					var syncDistribuidoresDB = function () {

						var fchangeAddRoll = function (snapshot) {
							var objRole = {
								id: snapshot.key,
								nombre: snapshot.val().nombre,
								enviado: 1
							};
							dbSql.insertOrReplaceRow("tb_distribuidores_externos", objRole, function () {
								interceptorService.loadingPermissions();
							});
						};
						var fdeleteRoll = function (snapshot) {
							dbSql.deleteRow("tb_distribuidores_externos", "id = ?", [snapshot.key], function () {
								interceptorService.loadingPermissions();
							});
						};
						//Liseners Roles
						$rootScope.createLisenersCajeros("Tiendas/" + idTienda + "/proveedores/", fchangeAddRoll, fchangeAddRoll, fdeleteRoll);
						console.log("Proceso Grupal Distribuidores Actualizados.");
						deferred.resolve("Distribuidores Actualizados");
					}

					var fError = function (err) {
						deferred.reject("Error al elimianr tb_distribuidores_externos", err);
					};
					dbSql.makeInDB("DELETE FROM tb_distribuidores_externos;", [], syncDistribuidoresDB, fError);
				};

				var updateDistribuidoresFB = function (tx, rx) {
					if (rx.rows.length > 0) {
						for (position = 0; position < rx.rows.length; position++) {
							var distribuidor = {
								'id': rx.rows[position].id,
								'nombre': rx.rows[position].nombre
							};
							var updatedCounter = 0;
							firebase.database().ref("Tiendas/" + idTienda + "/proveedores/" + distribuidor.id + "/nombre").set(distribuidor.nombre, function (error) {
								if (error) {
									console.log("Error al al actualizar cambio en Firebase de Distribuidor.", error);
								} else {
									updatedCounter++;
									console.log("Se actualizo cambio en Firebase de Distribuidor.", updatedCounter + "-" + rx.rows.length);
									if (updatedCounter == rx.rows.length)
										updateTBdistribuidores();
								}
							});
						}
					} else {
						updateTBdistribuidores();
					}
				};

				var fError = function (err) {
					deferred.reject("Error al seleccionar tb_distribuidores_externos", err);
				};
				var arrayColumns = ["*"];
				var condition = "enviado = 0";
				dbSql.selectRows("tb_distribuidores_externos", arrayColumns, condition, [], updateDistribuidoresFB, fError);
			}
			return deferred.promise;
		};

		/****************************************
		*	@date: 09-NOV-2017					*
		*	@author: ngarcia					*
		*										*
		*		Actualizar datos de fiados		*
		*										*
		*	Sincronizacion de datos de Clientes,*
		*	abonos, fechas promesas de FB a BD 	*
		*	local.						 		*
		*****************************************/
		$rootScope.inicializarSyncFiados = function () {
			var deferred = $q.defer();
			if ($rootScope.networkStatusConnection) {
				//Toma el ultimo id de MovSync y lo guarda en el versionado de BD local (VersionInfoFb)
				var refMovSync = firebase.database().ref("Tiendas/" + idTienda + "/movimientoSync/");
				refMovSync.orderByKey().limitToLast(1).once("value", function (snapshot) {
					if (snapshot.exists()) {
						var lastIdSyncFiado;
						console.log("ultimo id fiado", lastIdSyncFiado);
						snapshot.forEach(function (child) {
							lastIdSyncFiado = child.key;
						});
						var objMovSync = {
							valor: lastIdSyncFiado
						}
						dbSql.updateRows("VersionInfoFb", objMovSync, "versionId = ?", ['5'], function (st, rs) {
							console.log("version actualizada FB: " + (lastIdSyncFiado) + " de: MovSync");
						});
					}
					else {
						deferred.reject("No se encontro nodo de fiados");
					}
				});

				//Obtener version de FB Clientes
				$(".download_text").html("Actualizando Clientes");

				var refVersionClientes = firebase.database().ref("Tiendas/" + idTienda + "/clientes/version");
				refVersionClientes.once('value', function (snapshot) {
					if (snapshot.exists()) {
						console.log("version cliente", snapshot.val());
						versionClienteFB = snapshot.val();
						var arrayColumns = ["*"];
						var condition = "versionId = ? ";
						var arrayData = ['1'];
						//Obtener Version de BD Local
						dbSql.selectRows("VersionInfoFb", arrayColumns, condition, arrayData, function (tx, rx) {
							var version = rx.rows[0];
							versionClienteDB = version.valor;
							//Si la version FB y BD no son iguales inicia la sincronizacion de clientes
							if (versionClienteDB != versionClienteFB) {
								var promise = $scope.SyncClientes();
								promise.then(function (res) {
									$(".download_text").html("Actualizando Abonos");
									var objUpdateVersion = {
										valor: versionClienteFB
									}
									//Si la sincronizacion fue exitosa actualiza version de clientes en BD
									dbSql.updateRows("VersionInfoFb", objUpdateVersion, "versionId = ?", ['1'], function (st, rs) {
										console.log("version actualizada FB: " + (versionClienteFB) + " de: clientes");
									});
									console.log("inicia syncronizacion abonos");
									//Inicia Sincronización de Abonos
									$scope.initSyncAbonos(deferred);
								}, function (err) {
									console.log('Error al sincronizar clientes');
									$(".download_text").html("Actualizando Abonos");
									//Inicia Sincronización de Abonos
									$scope.initSyncAbonos(deferred);
								});

							}
							else {
								$(".download_text").html("Actualizando Abonos");
								$scope.initSyncAbonos(deferred);
							}
						});
					}
					else {
						deferred.reject("No se encontro nodo de fiados");
						$scope.addEntryFirebase();
					}
				});
			}
			else {
				deferred.reject("No se pudo sincronizar fiados a falta de internet");
			}
			return deferred.promise;
		}

		/****************************************
		*	@date: 09-NOV-2017					*
		*	@author: ngarcia					*
		*										*
		*				Sync Clientes			*
		*										*
		*	Sincronizacion de datos de Clientes,*
		*	insert,delete,update				*
		*****************************************/
		$scope.SyncClientes = function () {
			var deferred = $q.defer();
			var refSyncCliente = firebase.database().ref("Tiendas/" + idTienda + "/clientes/");
			refSyncCliente.once('value', function (snapshot) {
				var listObjClientesFB = [];
				var listKeyClientesFB = [];
				if (snapshot.exists()) {
					listObjClientesFB = snapshot.val();
					listKeyClientesFB = Object.keys(snapshot.val());
					listKeyClientesFB.splice(listKeyClientesFB.indexOf("version"), 1);
				}

				dbSql.selectRows("tb_clientes", ["*"], "", [], function (tx, rx) {
					listKeyClientesDB = [];

					angular.forEach(rx.rows, function (value, key) {
						listKeyClientesDB.push(value.idCliente);
					});
					if (listKeyClientesDB.length > 0 || listKeyClientesFB.length > 0) {
						listaInsertClientes = $recursosVM.compareArray(listKeyClientesFB, listKeyClientesDB);
						listaDeleteClientes = $recursosVM.compareArray(listKeyClientesDB, listKeyClientesFB);
						listaUpdateClientes = $recursosVM.equalsArray(listKeyClientesDB, listKeyClientesFB);

						//Inicia Insercion de Clientes
						angular.forEach(listaInsertClientes, function (value, key) {
							$scope.generaMovClientes(listObjClientesFB[value], value, 1);
						});

						//Inicia Delete de Clientes
						angular.forEach(listaDeleteClientes, function (value, key) {
							$scope.generaMovClientes($recursosVM.objectFindByKey(rx.rows, "idCliente", value), value, 3);
						});

						//Inicia Update de Clientes
						angular.forEach(listaUpdateClientes, function (value, key) {
							$scope.generaMovClientes(listObjClientesFB[value], value, 2);
						});

						deferred.resolve("Sincronizacion exitosa");
					}
					else {
						deferred.reject("Sin clientes");
					}
				});

			});
			return deferred.promise;
		}

		/****************************************
		*	@date: 10-NOV-2017					*
		*	@author: ngarcia					*
		*										*
		*			Movimientos Clientes		*
		*										*
		*	Insert,delete,update de clientes 	*
		*	en BD Local.						*
		*****************************************/
		$scope.generaMovClientes = function (objCliente, idCliente, tipoMov, isPromise = false) {
			if (isPromise)
				var deferred = $q.defer();
			var dataCliente = {};

			//Genera objeto si es insert o update
			if (tipoMov != 3) {
				dataCliente = {
					idCliente: idCliente,
					nombre: objCliente.nombre,
					apPaterno: objCliente.ap_paterno,
					apMaterno: objCliente.ap_materno,
					alias: objCliente.alias,
					estatus: objCliente.estatus + "",
					email: objCliente.email,
					credito: objCliente.credito,
					ultimoPago: objCliente.ultimoPago,
					lealtad: (objCliente.lealtad) ? 1 : 0,
					idShopper: objCliente.id_shopper + "",
					sexo: objCliente.sexo,
					fechaAltaLealtad: objCliente.fecha_alta_lealtad,
					telefonoUno: objCliente.telefonoUno,
					fecha_nacimiento: (objCliente.fecha_nacimiento) ? objCliente.fecha_nacimiento : '',
					direccion: objCliente.direccion,
					total: objCliente.total
				}
			}
			switch (tipoMov) {
				case 1: //INSERT
					var arrayColumns = ["*"];
					var condition = "idCliente = ? ";
					var arrayData = [idCliente];
					//Verificar que no este agregado el cliente
					dbSql.selectRows("tb_clientes", arrayColumns, condition, arrayData, function (tx, rx) {
						if (rx.rows.length <= 0) {
							dbSql.insertRow("tb_clientes", dataCliente, function (tx, rx) {
								console.log("Cliente generado", dataCliente);
								if (isPromise)
									deferred.resolve("Guardado exitoso");
							});
						}
					});
					break;

				case 2://Update
					var condition = " idCliente = ? ";
					var arraydata = [idCliente];
					dbSql.updateRows("tb_clientes", dataCliente, condition, arraydata, function (tx, rx) {
						console.log("Cliente modificado", dataCliente);
						if (isPromise)
							deferred.resolve("Actualizacion exitoso");
					});
					break;

				case 3://Delete
					var conditionDelete = " idCliente = ? ";
					var arraydataDelete = [idCliente];
					dbSql.deleteRow("tb_clientes", conditionDelete, arraydataDelete, function () {
						console.log("Cliente eliminado: ", idCliente);
						var conditionDelete = " idCliente = ? ";
						var arraydataDelete = [idCliente];
						dbSql.deleteRow("tb_promesa_pago", conditionDelete, arraydataDelete, function () {
							console.log("Fechas Promesas Eliminadas: ", idCliente);
							if (isPromise)
								deferred.resolve("Eliminacion exitosa");
						});
					});
					break;
			}
			if (isPromise)
				return deferred.promise;
		};

		/****************************************
		*	@date: 10-NOV-2017					*
		*	@author: ngarcia					*
		*										*
		*			Inicia Sync Abonos			*
		*										*
		*	Checar version de abonos para 		*
		*	iniciar Sync de Abonos.		 		*
		*****************************************/
		$scope.initSyncAbonos = function (promesaFiado) {
			//Obtener version de FB Abonos
			var refVersionAbono = firebase.database().ref("Tiendas/" + idTienda + "/abonos/version");
			refVersionAbono.once('value', function (snapshot) {
				console.log("version abonos", snapshot.val());
				versionAbonoFB = snapshot.val();
				var arrayColumns = ["*"];
				var condition = "versionId = ? ";
				var arrayData = ['3'];
				//Obtener version de DB Abonos
				dbSql.selectRows("VersionInfoFb", arrayColumns, condition, arrayData, function (tx, rx) {
					var version = rx.rows[0];
					versionAbonoDB = version.valor;
					//Si la version FB y BD no son iguales inicia la sincronizacion de abonos
					if (versionAbonoDB != versionAbonoFB) {
						var promise = $scope.SyncAbonos();
						promise.then(function (res) {
							$(".download_text").html("Actualizando Fechas Promesa");
							var objUpdateVersion = {
								valor: versionAbonoFB
							}
							//Si la sincronizacion fue exitosa actualiza version de abonos en BD
							dbSql.updateRows("VersionInfoFb", objUpdateVersion, "versionId = ?", ['3'], function (st, rs) {
								console.log("version actualizada FB: " + (versionAbonoFB) + " de: abonos");
							});
							console.log("inicia syncronizacion fecha promesa");
							//Inicia Sincronización de Fechas Promesas
							$scope.initSyncFPromesas(promesaFiado);
						}, function (err) {
							console.log('Error al sincronizar abonos');
							$(".download_text").html("Actualizando Fechas Promesa");
							//Inicia Sincronización de Fechas Promesas
							$scope.initSyncFPromesas(promesaFiado);
						});

					}
					else {
						$(".download_text").html("Actualizando Fechas Promesa");
						//Inicia Sincronización de Fechas Promesas
						$scope.initSyncFPromesas(promesaFiado);
					}
				});
			});
		};

		/****************************************
		*	@date: 09-NOV-2017					*
		*	@author: ngarcia					*
		*										*
		*				Sync Abonos				*
		*										*
		*	Sincronizacion de datos de Abonos	*
		*	insert								*
		*****************************************/
		$scope.SyncAbonos = function () {
			var deferred = $q.defer();
			var arrayColumns = ["*"];
			var condition = "versionId = ? ";
			var arrayData = ['6'];
			//Obtener version de DB Abonos
			dbSql.selectRows("VersionInfoFb", arrayColumns, condition, arrayData, function (tx, rv) {
				var refSyncAbono = firebase.database().ref("Tiendas/" + idTienda + "/abonos");
				if (rv.rows.length > 0) {
					var ultimoAbono = rv.rows[0].valor;
					var initRefSyncAbono = refSyncAbono.orderByChild("fecha").startAt(ultimoAbono);
				}
				else {
					var initRefSyncAbono = refSyncAbono;
				}
				initRefSyncAbono.once('value', function (snapshot) {
					var listObjAbonoFB = [];
					var listKeyAbonoFB = [];
					if (snapshot.exists()) {
						listObjAbonoFB = snapshot.val();
						listKeyAbonoFB = Object.keys(snapshot.val());
						if (listKeyAbonoFB.indexOf("version") >= 0)
							listKeyAbonoFB.splice(listKeyAbonoFB.indexOf("version"), 1);
					}

					dbSql.selectRows("tb_abonos", ["*"], "", [], function (tx, rx) {
						listKeyAbonoDB = [];

						angular.forEach(rx.rows, function (value, key) {
							listKeyAbonoDB.push(value.idAbono);
						});
						if (listKeyAbonoFB.length > 0) {
							listaInsertAbonos = $recursosVM.compareArray(listKeyAbonoFB, listKeyAbonoDB);

							//Inicia Insercion de Abonos
							var ultimaFechaAbono = "";
							angular.forEach(listaInsertAbonos, function (value, key) {
								$scope.generaMovAbonos(listObjAbonoFB[value], value, 1);
								if (ultimaFechaAbono) {
									fechaCompare = new Date(listObjAbonoFB[value].fecha);
									fechaAbonoCompare = new Date(ultimaFechaAbono);
									if (fechaCompare > fechaAbonoCompare)
										ultimaFechaAbono = listObjAbonoFB[value].fecha;
								} else {
									ultimaFechaAbono = listObjAbonoFB[value].fecha;
								}
							});

							if (ultimoAbono && listaInsertAbonos.length > 0) {
								var objUpdateVersion = {
									valor: ultimaFechaAbono
								}
								//Actualiza la fecha del ultimo abono sincronizado
								dbSql.updateRows("VersionInfoFb", objUpdateVersion, "versionId = ?", ['3'], function (st, rs) {
									console.log("version actualizada FB: " + (ultimaFechaAbono) + " de: ultima fecha de sync abonos");
								});
							}
							else {
								var dataVersion = {
									versionId: 6,
									descripcion: "ultima fecha de sync abonos",
									valor: ultimaFechaAbono
								}
								//Inserta la fecha del ultimo abono sincronizado
								dbSql.insertRow("VersionInfoFb", dataVersion, function (tx, rx) {
									console.log("version fecha insertada", dataVersion);
								});
							}

							deferred.resolve("Sincronizacion exitosa");
						}
						else {
							deferred.reject("Sin abonos");
						}
					});

				});
			});
			return deferred.promise;
		}

		/****************************************
		*	@date: 10-NOV-2017					*
		*	@author: ngarcia					*
		*										*
		*			Movimientos Abonos			*
		*										*
		*	Insert de Abonos					*
		*****************************************/
		$scope.generaMovAbonos = function (objAbono, idAbono, isPromise = false) {
			if (isPromise)
				var deferred = $q.defer();
			var dataAbono = {};

			//Genera objeto si es insert

			var dataAbono = {
				idAbono: idAbono,
				fecha: objAbono.fecha,
				monto: objAbono.monto,
				idCajero: objAbono.id_cajero == 1 ? "1" : "0",
				idCliente: objAbono.idCliente,
			}
			var arrayColumns = ["*"];
			var condition = "idAbono = ? ";
			var arrayData = [idAbono];
			//Verificar que no este agregado el abono
			dbSql.selectRows("tb_abonos", arrayColumns, condition, arrayData, function (tx, rx) {
				if (rx.rows.length <= 0) {
					dbSql.insertRow("tb_abonos", dataAbono, function (tx, rx) {
						console.log("Abono generado", dataAbono);
						if (isPromise)
							deferred.resolve("Guardado exitoso");
					});
				}
			});
			if (isPromise)
				return deferred.promise;
		};

		/****************************************
		*	@date: 10-NOV-2017					*
		*	@author: ngarcia					*
		*										*
		*		Inicia Sync Fechas Promesas		*
		*										*
		*	Checar version de fechas promesa 	*
		* 	para iniciar Sync de fechas promesa.*
		*****************************************/
		$scope.initSyncFPromesas = function (promesaFiado) {
			//Obtener version de FB promesa pagos
			var refVersionPromesa = firebase.database().ref("Tiendas/" + idTienda + "/promesasPago/version");
			refVersionPromesa.once('value', function (snapshot) {
				console.log("version promesasPago", snapshot.val());
				versionPromesaFB = snapshot.val();
				var arrayColumns = ["*"];
				var condition = "versionId = ? ";
				var arrayData = ['4'];
				//Obtener version de DB promesa pagos
				dbSql.selectRows("VersionInfoFb", arrayColumns, condition, arrayData, function (tx, rx) {
					var version = rx.rows[0];
					versionPromesaDB = version.valor;
					//Si la version FB y BD no son iguales inicia la sincronizacion de promesa pagos
					if (versionPromesaDB != versionPromesaFB) {
						var promise = $scope.SyncPromesaPagos();
						promise.then(function (res) {
							if (!$rootScope.isActiveProcesos) {
								//console.log("Se va a cerrar la capa gris por 9310");
								$('#modalLoading').modal('hide');
								$(".download_text").html("Iniciando Aplicación");
							}

							var objUpdateVersion = {
								valor: versionPromesaFB
							}
							//Si la sincronizacion fue exitosa actualiza version de promesa pagos en BD
							dbSql.updateRows("VersionInfoFb", objUpdateVersion, "versionId = ?", ['4'], function (st, rs) {
								console.log("version actualizada FB: " + (versionPromesaFB) + " de: fechas promesa");
							});
							console.log("inicia actualizacion de datos");
							//Inicia Sincronización de Fechas Promesas
							$scope.addEntryFirebase();
							$rootScope.iniciarListenerFBClientes(false, promesaFiado);
						}, function (err) {
							console.log('Error al sincronizar promesa pagos');
							//console.log("Se va a cerrar la capa gris por 9328");
							$('#modalLoading').modal('hide');
							$(".download_text").html("Iniciando Aplicación");
							$scope.addEntryFirebase();
							$rootScope.iniciarListenerFBClientes(false, promesaFiado);
						});

					}
					else {
						//console.log("Se va a cerrar la capa gris por 9338");
						$('#modalLoading').modal('hide');
						$(".download_text").html("Iniciando Aplicación");
						$scope.addEntryFirebase();
						$rootScope.iniciarListenerFBClientes(false, promesaFiado);
					}
				});
			});
		};

		/****************************************
		*	@date: 09-NOV-2017					*
		*	@author: ngarcia					*
		*										*
		*			Sync Fechas Promesa			*
		*										*
		*	Sincronizacion de datos de Fechas	*
		*	Promesa insert,update,delete		*
		*****************************************/
		$scope.SyncPromesaPagos = function () {
			var deferred = $q.defer();
			var refSyncPromesaPago = firebase.database().ref("Tiendas/" + idTienda + "/promesasPago");
			refSyncPromesaPago.once('value', function (snapshot) {
				var listObjPromesaFB = [];
				var listKeyPromesaFB = [];
				if (snapshot.exists()) {
					listObjPromesaFB = snapshot.val();
					listKeyPromesaFB = Object.keys(snapshot.val());
					if (listKeyPromesaFB.indexOf("version") >= 0)
						listKeyPromesaFB.splice(listKeyPromesaFB.indexOf("version"), 1);
				}

				dbSql.selectRows("tb_promesa_pago", ["*"], "", [], function (tx, rx) {
					listKeyPromesaDB = [];

					angular.forEach(rx.rows, function (value, key) {
						listKeyPromesaDB.push(value.idpago);
					});
					if (listKeyPromesaFB.length > 0) {
						listaInsertPromesa = $recursosVM.compareArray(listKeyPromesaFB, listKeyPromesaDB);
						listaDeletePromesa = $recursosVM.compareArray(listKeyPromesaDB, listKeyPromesaFB);
						listaUpdatePromesa = $recursosVM.equalsArray(listKeyPromesaDB, listKeyPromesaFB);

						//Inicia Insercion de Fechas Promesa
						angular.forEach(listaInsertPromesa, function (value, key) {
							$scope.generaMovPromesaPagos(listObjPromesaFB[value], value, 1);
						});

						//Inicia Delete de Fechas Promesa
						angular.forEach(listaDeletePromesa, function (value, key) {
							$scope.generaMovPromesaPagos($recursosVM.objectFindByKey(rx.rows, "idpago", value), value, 3);
						});

						//Inicia Update de Fechas Promesa
						angular.forEach(listaUpdatePromesa, function (value, key) {
							$scope.generaMovPromesaPagos(listObjPromesaFB[value], value, 2);
						});

						deferred.resolve("Sincronizacion exitosa");
					}
					else {
						deferred.reject("Sin Fechas Promesa");
					}
				});

			});
			return deferred.promise;
		}

		/****************************************
		*	@date: 10-NOV-2017					*
		*	@author: ngarcia					*
		*										*
		*		Movimientos Fechas Promesa		*
		*										*
		*	Insert,delete,update de Fechas 		*
		*	Promesa en BD Local.				*
		*****************************************/
		$scope.generaMovPromesaPagos = function (objPromesa, idPromesa, tipoMov, isPromise = false) {
			if (isPromise)
				var deferred = $q.defer();

			switch (tipoMov) {
				case 1: //INSERT
					var dataFechaPromesa = {
						idpago: idPromesa,
						idCliente: objPromesa.idCliente,
						fechaCompra: (objPromesa.fecha_venta) ? objPromesa.fecha_venta : objPromesa.fechaCompra,
						fechaPromesa: (objPromesa.fecha_promesa) ? objPromesa.fecha_promesa : objPromesa.fechaPromesa,
						monto: objPromesa.monto,
						idVenta: (objPromesa.id_venta) ? objPromesa.id_venta : objPromesa.idVenta,
						estatus: objPromesa.estatus,
						montoTemp: objPromesa.montoTemp
					}
					var arrayColumns = ["*"];
					var condition = "idpago = ? ";
					var arrayData = [idPromesa];
					//Verificar que no este agregado la fecha promesa
					dbSql.selectRows("tb_promesa_pago", arrayColumns, condition, arrayData, function (tx, rx) {
						if (rx.rows.length <= 0) {
							dbSql.insertRow("tb_promesa_pago", dataFechaPromesa, function (tx, rx) {
								console.log("Fecha Promesa generado", dataFechaPromesa);
								if (isPromise)
									deferred.resolve("Guardado exitoso");
							});
						}
					});
					break;

				case 2://Update
					var condition = " idpago = ? ";
					var arraydata = [idPromesa];
					if (!objPromesa.fechaCompra && objPromesa.fecha_venta) {
						objPromesa.fechaCompra = (objPromesa.fecha_venta) ? objPromesa.fecha_venta : objPromesa.fechaCompra;
						delete objPromesa.fecha_venta;
					}
					if (!objPromesa.fechaPromesa && objPromesa.fecha_promesa) {
						objPromesa.fechaPromesa = (objPromesa.fecha_promesa) ? objPromesa.fecha_promesa : objPromesa.fechaPromesa;
						delete objPromesa.fecha_promesa;
					}
					if (!objPromesa.idVenta && objPromesa.id_venta) {
						objPromesa.idVenta = (objPromesa.id_venta) ? objPromesa.id_venta : objPromesa.idVenta;
						delete objPromesa.id_venta;
					}
					dbSql.updateRows("tb_promesa_pago", objPromesa, condition, arraydata, function (tx, rx) {
						console.log("Fecha Promesa modificado", objPromesa);
						if (isPromise)
							deferred.resolve("Actualizacion exitosa");
					});
					break;

				case 3://Delete
					var conditionDelete = " idpago = ? ";
					var arraydataDelete = [idPromesa];
					dbSql.deleteRow("tb_promesa_pago", conditionDelete, arraydataDelete, function () {
						console.log("Fecha Promesa eliminado: ", idPromesa);
						if (isPromise)
							deferred.resolve("Eliminacion exitosa");
					});
					break;
			}

			if (isPromise)
				return deferred.promise;
		};


		$rootScope.iniciarListenerFBClientes = function (changeListener = false, promesaFiado = null) {

			console.log("Movimientos0");

			var arrayColumns = ["*"];
			var condition = "versionId = ? ";
			var arrayData = ['5'];
			dbSql.selectRows("VersionInfoFb", arrayColumns, condition, arrayData, function (tx, rx) {
				var version = rx.rows[0];
				versionFB = version.valor;
				var refMovSync = firebase.database().ref("Tiendas/" + idTienda + "/movimientoSync");
				if (changeListener)
					$scope.queryFBMovSync.off();
				if (versionFB != "") {
					$scope.queryFBMovSync = refMovSync.orderByKey().startAt(versionFB);
				} else {
					console.log("Movimientos0");
					$scope.queryFBMovSync = refMovSync;
				}

				var movimientosSync = $scope.queryFBMovSync.on('value', function (snapshot) {
					if (snapshot.exists()) {
						auxArrayMovSync = snapshot.val();
						$scope.arrayMovSync = [];

						snapshot.forEach(function (child) {
							if (versionFB != child.key) {
								$scope.arrayMovSync[child.key] = child.val();
							}
						});

						console.log("List movimientos a sincronizar: ", $scope.arrayMovSync);

						$scope.sincronizarMovSync();
					}

				});
				if (promesaFiado != null)
					promesaFiado.resolve("Sincronizacion de Fiados y activacion de listener exitoso");
			});



		};

		$scope.sincronizarMovSync = function () {

			var keys = Object.keys($scope.arrayMovSync);
			if (keys.length > 0) {
				var idMovimientoFB = keys[0];
				var dataMovSync = $scope.arrayMovSync[idMovimientoFB];

				console.log("Movimiento sync update", dataMovSync);

				var tipoOperacion = 0;

				switch (dataMovSync.tipoOperacion) {
					case 1:
						tipoOperacion = 1; break;
					case 2:
						tipoOperacion = 3; break;
					case 3:
						tipoOperacion = 2; break;
				}
				var promise;
				switch (dataMovSync.origen) {
					case "clientes": {
						promise = $scope.generaMovClientes(dataMovSync.data, dataMovSync.idOrigen, tipoOperacion, true);
						break;
					}
					case "abonos": {
						promise = $scope.generaMovAbonos(dataMovSync.data, dataMovSync.idOrigen, tipoOperacion, true);
						break;
					}
					case "promesasPago": {
						promise = $scope.generaMovPromesaPagos(dataMovSync.data, dataMovSync.idOrigen, tipoOperacion, true);
						break;
					}
				}
				promise.then(function (res) {
					if (keys.length == 1) {
						var objMovSync = {
							valor: idMovimientoFB
						}
						dbSql.updateRows("VersionInfoFb", objMovSync, "versionId = ?", ['5'], function (st, rs) {
							console.log("version actualizada FB: " + (idMovimientoFB) + " de: MovSync");
							delete $scope.arrayMovSync[idMovimientoFB];
							$rootScope.iniciarListenerFBClientes(true);
						});
					}
					else {
						delete $scope.arrayMovSync[idMovimientoFB];
						$scope.sincronizarMovSync();
					}

				}, function (err) {
					console.log("No se pudo realizar el movimiento");
				});
			}
		}

		//Funcion para iniciar liseners de cajeros
		$scope.bndInitListenerFBCajeros = false;//Bandera para que solo entre una vez
		$rootScope.iniciarListenerFBCajeros = function (idTienda) {
			var deferred = $q.defer();
			if (!$scope.bndInitListenerFBCajeros) {
				$scope.bndInitListenerFBCajeros = true;
				console.warn("*init iniciarListenerFBCajeros*");

				//liseners de Rol
				var fchangeAddRoll = function (snapshot) {
					var objRole = {
						id_rol: snapshot.key,
						descripcion: snapshot.val().descripcion,
						estatus_rol: snapshot.val().estatus
					};
					dbSql.insertOrReplaceRow("tb_roles", objRole, function () {
						console.log("inserto or replace role", objRole);
						interceptorService.loadingPermissions();
					});
					console.log("add or Change Rol", snapshot.val());
				};
				var fdeleteRoll = function (snapshot) {
					dbSql.deleteRow("tb_roles", "id_rol = ?", [snapshot.key], function () {
						console.log("addDelete", snapshot.val());
						interceptorService.loadingPermissions();
					});
				};
				//Liseners Roles
				$rootScope.createLisenersCajeros("catalogos/" + infoService.idAppMovil + "/cajeros/roles", fchangeAddRoll, fchangeAddRoll, fdeleteRoll);

				//Liseners de modulos
				//Funcion de Recursiva para insertar hijos
				$rootScope.searchAndSaveModulo = function (objscope, objectIdModulo, key) {
					var objModulo = {
						id_modulo: key,
						descripcion: (typeof objscope.descripcion != 'undefined') ? objscope.descripcion : '',
						url: (typeof objscope.url != 'undefined') ? objscope.url : '',
						data_html: (typeof objscope.dataHTML != 'undefined') ? objscope.dataHTML : '',
						ID_PADRE: (objectIdModulo === key) ? '' : objectIdModulo,
						estatus_modulo: (typeof objscope.estatus != 'undefined') ? objscope.estatus : true
					};

					dbSql.insertOrReplaceRow("tb_modulos", objModulo, function () {
						console.log("inserto Modulo", objModulo);
					});

					if (!objscope.url) {
						for (var keyInter in objscope) {
							if (keyInter) {
								var objscopeInter = objscope[keyInter];
								$rootScope.searchAndSaveModulo(objscopeInter, objectIdModulo, keyInter);
							}
						}
					}
				};
				var fchangeAddModulos = function (snapshot) {
					$rootScope.searchAndSaveModulo(snapshot.val(), snapshot.key, snapshot.key);
					console.log("add or Change Rol", snapshot.val());
					interceptorService.loadingPermissions();
				};
				var fdeleteModulos = function (snapshot) {
					dbSql.deleteRow("tb_modulos", "id_modulo = ?", [snapshot.key], function () {
						console.log("addDelete Modulo", snapshot.val());
						interceptorService.loadingPermissions();
					});
				};
				//Liseners Roles
				$rootScope.createLisenersCajeros("catalogos/" + infoService.idAppMovil + "/cajeros/modulos", fchangeAddModulos, fchangeAddModulos, fdeleteModulos);


				//Liseners de usuario
				var fchangeAddUsuarios = function (snapshot) {
					var objCajero = snapshot.val();
					objCajero.usuario = snapshot.key;
					//    //Save data user
					var successEncriptUserCajero = function (dataEncriptCajero, dataCaj) {
						var usuarioCajeros = {
							usuario: dataEncriptCajero[0],
							nombre: dataEncriptCajero[1],
							contrasenia: dataCaj.contrasenia,
							correo: dataEncriptCajero[2],
							celular: dataEncriptCajero[3],
							rol: dataCaj.rol,
							movil_id: dataCaj.movilId,
							alias_movil: dataEncriptCajero[4],
							estatus_usuario: dataCaj.estatus_usuario,
							estatus_sesion: dataCaj.estatus_sesion,
							mac_adress: dataEncriptCajero[5],
						};
						var objUsuarioVM = {
							pin: objCajero.contrasenia
						}
						var successSaveUsuarioCajero = function () {
							console.log("Guardando usuario usuarioCajeros:", usuarioCajeros);
							// alert("se actualizaaaaaaaaaa Mac Address 21");
							dbSql.updateRows("tb_usuarioVM", objUsuarioVM, "usuarioCajero = ?", [objCajero.usuario], function (st, rs) {
								if (rs.rowsAffected > 0) {
									console.log("Guardando contrasenia de usuarioVM");
								}
							});
						};
						dbSql.insertOrReplaceRow("tb_usuarios", usuarioCajeros, successSaveUsuarioCajero);
						if (objCajero.accesos) {
							var objAccessos = objCajero.accesos;
							arrayUpdate = [];
							arrayInsert = [];
							for (var i in objAccessos) {
								arrayUpdate.push({
									ESTATUS: (objAccessos[i] === true)
								});
								arrayInsert.push({
									usuario: dataEncriptCajero[0],
									id_modulo: i,
									ESTATUS: (objAccessos[i] === true)
								});
							}
							var functionRecursiva = function (arrayUpdate, arrayInsert) {
								if (arrayUpdate.length > 0) {
									var successSaveAccesos = function (st, rs) {
										if (rs.rowsAffected > 0) {
											//console.warn("*** funcion recursiva lisener update usuarios_modulos***",arrayInsert[0].usuario,arrayInsert[0].id_modulo);
											arrayUpdate.splice(0, 1);
											arrayInsert.splice(0, 1);
											functionRecursiva(angular.copy(arrayUpdate), angular.copy(arrayInsert));
										} else {
											dbSql.insertRow("tb_usuarios_modulos", arrayInsert[0], function () {
												//console.warn("*** funcion recursiva lisener insert usuarios_modulos ***",arrayInsert[0].usuario,arrayInsert[0].id_modulo);
												arrayUpdate.splice(0, 1);
												arrayInsert.splice(0, 1);
												functionRecursiva(angular.copy(arrayUpdate), angular.copy(arrayInsert));
											});
										}
									};
									dbSql.updateRows("tb_usuarios_modulos", arrayUpdate[0], "usuario = ? AND id_modulo = ?", [arrayInsert[0].usuario, arrayInsert[0].id_modulo], successSaveAccesos);
								} else {
									interceptorService.loadingPermissions();
								}
							}//Fin functionRecursiva
							functionRecursiva(arrayUpdate, arrayInsert);
						}
					}
					var failEncriptUserCajero = function () {
						console.log("Encriptacion Cajeros Fallo");
					}
					var arrayData = [objCajero.usuario, objCajero.nombre, objCajero.correo, objCajero.celular, objCajero.aliasMovil, objCajero.macAdress];
					dataObj = {
						contrasenia: objCajero.contrasenia,
						rol: objCajero.rol,
						movil_id: objCajero.movilId,
						estatus_usuario: objCajero.statusUsuario,
						estatus_sesion: objCajero.statusSesion,
					};
					encriptarThread(arrayData, successEncriptUserCajero, failEncriptUserCajero, dataObj);
				};
				var fdeleteUsuarios = function (snapshot) {
					var arrayData = [snapshot.key];
					var successEncriptDeleteUser = function (dataEncriptDeleteUser) {
						dbSql.deleteRow("tb_usuarios", "usuario = ?", [dataEncriptDeleteUser[0]], function () {
							console.log("addDelete Usuarios", snapshot.val());
						});
						dbSql.deleteRow("tb_usuarios_modulos", "usuario = ?", [dataEncriptDeleteUser[0]], function () {
							console.log("addDelete Usuarios", snapshot.val());
							interceptorService.loadingPermissions();
						});
					}
					var failEncriptDeleteUser = function () {
						console.log("Fallo Encriptacion Delete User");
					}
					encriptarThread(arrayData, successEncriptDeleteUser, failEncriptDeleteUser);
				};
				//Liseners Usuarios
				$rootScope.createLisenersCajeros("Tiendas/" + idTienda + "/usuarios", fchangeAddUsuarios, fchangeAddUsuarios, fdeleteUsuarios);
				deferred.resolve("Se ha iniciado ListenerCajeros");
			}
			else {
				deferred.reject("ListenerCajeros ha sido iniciado previamente");
			}
			return deferred.promise;
		};

		//Funcion general para liceners
		$rootScope.createLisenersCajeros = function (urlRef, fadd, fchange, fdelete) {
			//console.warn(".: queryOnDemand :.","Creando listeners",urlRef);
			var ref = firebase.database().ref();
			var fechaPromesaRefAdded = ref.child(urlRef).on('child_added', fadd);
			var fechaPromesaRefChanged = ref.child(urlRef).on('child_changed', fchange);
			var fechaPromesaRefRemoved = ref.child(urlRef).on('child_removed', fdelete);
		}

		$rootScope.permisosSMSReceive = function (callbackSuccess, callbackError = null) {
			if (!$rootScope.isiOS) {
				cordova.plugins.diagnostic.requestRuntimePermission(function (status) {
					console.log("tiene permiso RECEIVE_SMS");
					callbackSuccess();
				}, function (error) {
					console.log("sin permiso RECEIVE_SMS", error);
					if (callbackError)
						callbackError();
					else
						callbackSuccess();
				}, "RECEIVE_SMS");
			}
			else {
				callbackSuccess();
			}
		}

		$rootScope.permisosLocation = function (callbackSuccess, callbackError = null) {
			if (device.platform == "Android" && device.platform == "android") {
				cordova.plugins.diagnostic.requestLocationAuthorization(function (status) {
					console.log("tiene permiso Location GPS");
					callbackSuccess();
				}, function (error) {
					console.log("sin permiso Location GPS", error);
					if (callbackError)
						callbackError();
					//else
					//	callbackSuccess();
				});
			} else {
				cordova.plugins.diagnostic.requestLocationAuthorization(function (status) {
					console.log("tiene permiso Location GPS");
					callbackSuccess();
				}, function (error) {
					console.log("sin permiso Location GPS", error);
					if (callbackError)
						callbackError();
					//else
					//	callbackSuccess();
				}, cordova.plugins.diagnostic.locationAuthorizationMode.ALWAYS);
			}
		}

		$rootScope.permisosBluetooth = function (callbackSuccess, callbackError = null) {
			let permissions = ["BLUETOOTH_SCAN", "BLUETOOTH_CONNECT"];
			cordova.plugins.diagnostic.requestBluetoothAuthorization(function () {
				console.log("tiene permiso Bluetooth");
				callbackSuccess();
			}, function (error) {
				console.log("sin permiso Bluetooth", error);
				if (callbackError)
					callbackError();
				else
					callbackSuccess();
			}, permissions);
		}

		$rootScope.permisosStorageTPVRoja = function () {
			var deferred = $q.defer();
			var permissions = cordova.plugins.permissions;
			permissions.checkPermission(permissions.READ_EXTERNAL_STORAGE, function (status) {
				if (status.hasPermission) {
					deferred.resolve();
				}
				else {
					console.warn("No (READ_EXTERNAL_STORAGE) ");
					permissions.requestPermission(permissions.READ_EXTERNAL_STORAGE, deferred.resolve, deferred.reject);
				}
			});
			return deferred.promise;
		}

		$rootScope.modal_printingTPV = function () {
			if ($rootScope.blockBackkeyDownAccion == 0) {
				$rootScope.blockBackkeyDown = true;
			}
			$('#modalLoadingPrintPOS').modal('show').on('hidden.bs.modal', function () {
				if ($rootScope.blockBackkeyDownAccion == 0) {
					$rootScope.blockBackkeyDown = false;
				}
				$(this).data('bs.modal', null);
			});
		}
		$rootScope.closeModal_printingTPV = function (err) {
			$('#modalLoadingPrintPOS').modal('hide');
			if (err) {
				$scope.messageShow("Error en la impresión: " + err);
			}
		}

		//Métodos que sube a firebase o guarda en DB dependiendo coneccion FIN

		var actualizarFechasPromesa = function (dataObject, idObject, deleteObj, idMovimientoFB) {
			if (deleteObj) {
				var conditionDelete = " idpago = ? ";
				var arraydataDelete = [idObject];
				dbSql.deleteRow("tb_promesa_pago", conditionDelete, arraydataDelete, function () {
					console.log("Fecha Promesa eliminado", idObject);
					//delete $scope.arrayMovSync[idMovimientoFB];
					$scope.listenerOcupado = false;
					//	$scope.sincronizarMovSync();
				});
			}
			else {
				var dataFechaPromesa = {
					idpago: idObject,
					idCliente: dataObject.idCliente,
					fechaCompra: dataObject.fecha_venta,
					fechaPromesa: dataObject.fecha_promesa,
					monto: dataObject.monto,
					idVenta: dataObject.id_venta,
					estatus: dataObject.estatus,
					montoTemp: dataObject.montoTemp
				}
				var conditionDelete = " idpago = ? ";
				var arraydataDelete = [idObject];
				dbSql.deleteRow("tb_promesa_pago", conditionDelete, arraydataDelete, function () {
					dbSql.insertRow("tb_promesa_pago", dataFechaPromesa, function (tx, rx) {
						console.log("Fecha Promesa generada", dataFechaPromesa);
						//delete $scope.arrayMovSync[idMovimientoFB];
						$scope.listenerOcupado = false;
						//$scope.sincronizarMovSync();
					});
				});
			}

		};

		var actualizarClientes = function (dataObject, idObject, deleteObj, idMovimientoFB) {
			if (deleteObj) {
				var conditionDelete = " idCliente = ? ";
				var arraydataDelete = [idObject];
				dbSql.deleteRow("tb_clientes", conditionDelete, arraydataDelete, function () {
					var conditionDelete = " idCliente = ? ";
					var arraydataDelete = [idObject];
					dbSql.deleteRow("tb_promesa_pago", conditionDelete, arraydataDelete, function () {
						console.log("Cliente eliminado", idObject);
						//delete $scope.arrayMovSync[idMovimientoFB];
						$scope.listenerOcupado = false;
						//$scope.sincronizarMovSync();
						setTimeout(function () {
							$rootScope.seleccionarClientes();
						}, 1000);
					});
				});
			}
			/* else{
				 var lealtad = 0;
				 if(dataObject.lealtad){
					 lealtad = 1;
				 }
				 var dataCliente = {
					 idCliente: idObject,
					 nombre: dataObject.nombre,
					 apPaterno: dataObject.ap_paterno,
					 apMaterno: dataObject.ap_materno,
					 alias: dataObject.alias,
					 estatus: dataObject.estatus+"",
					 email: dataObject.email,
					 credito: dataObject.credito,
					 ultimoPago: dataObject.ultimoPago,
					 lealtad: lealtad,
					 idShopper: dataObject.id_shopper+"",
					 sexo: dataObject.sexo,
					 fechaAltaLealtad: dataObject.fecha_alta_lealtad,
					 telefonoUno: dataObject.telefonoUno,
					 direccion: dataObject.direccion,
					 total: dataObject.total
				 }
				 var condition = " idCliente = ? ";
				 var arraydata = [idObject];
	 
				 dbSql.selectRows("tb_clientes",["*"],condition,arraydata, function(tx, rs){
					 if(rs.rows.length == 0){
					   dbSql.insertRow("tb_clientes", dataCliente, function(tx,rx){
						 console.log("Cliente generado", dataCliente);
						 //delete $scope.arrayMovSync[idMovimientoFB];
						 $scope.listenerOcupado = false;
						 //$scope.sincronizarMovSync();
						 setTimeout(function(){
							 $rootScope.seleccionarClientes();
						 }, 1000);
					   });
					 } else{
					  dbSql.updateRows("tb_clientes", dataCliente,condition,arraydata, function(tx,rx){
						 console.log("Cliente generado", dataCliente);
						 //delete $scope.arrayMovSync[idMovimientoFB];
						 $scope.listenerOcupado = false;
						 //$scope.sincronizarMovSync();
						 setTimeout(function(){
							 $rootScope.seleccionarClientes();
						 }, 1000);
						 });
					 }
				 });
			 }*/

		};

		var actualizarAbonos = function (dataObject, idObject, deleteObj, idMovimientoFB) {
			if (deleteObj) {
				var conditionDelete = " idAbono = ? ";
				var arraydataDelete = [idObject];
				dbSql.deleteRow("tb_abonos", conditionDelete, arraydataDelete, function () {
					//delete $scope.arrayMovSync[idMovimientoFB];
					$scope.listenerOcupado = false;
					//$scope.sincronizarMovSync();
					console.log("Abono eliminado", idObject);
				});
			}
			else {
				var dataAbono = {
					idAbono: idObject,
					fecha: dataObject.fecha,
					monto: dataObject.monto,
					idCajero: dataObject.id_cajero == 1 ? "1" : "0",
					idCliente: dataObject.idCliente,
				}
				var conditionDelete = " idAbono = ? ";
				var arraydataDelete = [idObject];
				dbSql.deleteRow("tb_abonos", conditionDelete, arraydataDelete, function () {
					dbSql.insertRow("tb_abonos", dataAbono, function (tx, rx) {
						console.log("Abono generado", dataAbono);
						//delete $scope.arrayMovSync[idMovimientoFB];
						$scope.listenerOcupado = false;
						//$scope.sincronizarMovSync();
					});
				});
			}
		};

		//verifica si es necesario syncronizar datos
		var checarVersion = function (type, versionFB, deleteObj) {
			if (dbSqlSync == null) {
				let isAndroid = (device.platform == "Android" || device.platform == "android");
				dbSqlSync = new DBSQLite("MyDB", isAndroid);
			}
			var idTable = -1;
			switch (type) {
				case "clientes": {
					idTable = 1;
					break;
				}
				case "ventas": {
					idTable = 2;
					break;
				}
				case "abonos": {
					idTable = 3;
					break;
				}
				case "promesasPago": {
					idTable = 4;
					break;
				}
			}
			dbSqlSync.makeInDB("select valor from VersionInfoFb where versionId = " + idTable, [], function (tx, rx) {
				switch (type) {
					case "clientes": {
						if (rx.rows[0].valor != versionFB) {
							actualizarClientes(versionFB, deleteObj);
						}
						else {
							clientesListFB = [];
							primeraSyncClienteFB = false;
						}
						break;
					}
					case "ventas": {
						if (rx.rows[0].valor != versionFB) {

						}
						else {
							ventasListFB = [];
						}
						break;
					}
					case "abonos": {
						if (rx.rows[0].valor != versionFB) {
							actualizarAbonos(versionFB, deleteObj)
						}
						else {
							abonosListFB = [];
							primeraSyncAbonoFB = false;
						}
						break;
					}
					case "promesasPago": {
						if (rx.rows[0].valor != versionFB) {
							actualizarFechasPromesa(versionFB, deleteObj);
						}
						else {
							fechaPromesaListFB = [];
							primeraSyncFB = false;
						}
						break;
					}
				}
			});
		};

		//Metodo que veifica version y actualiza datos
		var verificarDatos = function (type, data, idObject, deleteObj) {
			var isVersion = parseInt(data);
			switch (type) {
				case "clientes": {
					if (isVersion > 0) {
						if (clienteDelete != null) {
							deleteObj = true;
						}
						checarVersion(type, isVersion, deleteObj);
					}
					else {

						var lealtad = 0;
						if (data.lealtad) {
							lealtad = 1;
						}

						var cliente = {
							idCliente: idObject,
							nombre: data.nombre,
							apPaterno: data.ap_paterno,
							apMaterno: data.ap_materno,
							alias: data.alias,
							estatus: data.estatus + "",
							email: data.email,
							credito: data.credito,
							ultimoPago: data.ultimoPago,
							lealtad: lealtad,
							idShopper: data.id_shopper + "",
							sexo: data.sexo,
							fechaAltaLealtad: data.fecha_alta_lealtad,
							telefonoUno: data.telefonoUno,
							direccion: data.direccion,
							total: data.total
						}
						if (deleteObj) {
							clienteDelete = cliente;
						}
						else {
							clientesListFB.push(cliente);
						}
					}
					break;
				}
				case "ventas": {
					//hasta que se quite el sync y cambie por firebase
					break;
				}
				case "abonos": {
					if (isVersion > 0) {
						if (abonoDelete != null) {
							deleteObj = true;
						}
						checarVersion(type, isVersion, deleteObj);
					}
					else {
						var abono = {
							idAbono: idObject,
							fecha: data.fecha,
							monto: data.monto,
							idCajero: data.id_cajero == 1 ? "1" : "0",
							idCliente: data.idCliente,
						}
						if (deleteObj) {
							abonoDelete = abono;
						}
						else {
							abonosListFB.push(abono);
						}
					}

					break;
				}
				case "promesasPago": {
					if (isVersion > 0) {
						if (fechaPromesaDelete != null) {
							deleteObj = true;
						}
						checarVersion(type, isVersion, deleteObj);
					}
					else {
						var fechaPromesa = {
							idpago: idObject,
							idCliente: data.idCliente,
							fechaCompra: data.fecha_venta,
							fechaPromesa: data.fecha_promesa,
							monto: data.monto,
							idVenta: data.id_venta,
							estatus: data.estatus,
							montoTemp: data.montoTemp
						}
						if (deleteObj) {
							fechaPromesaDelete = fechaPromesa;
						}
						else {
							fechaPromesaListFB.push(fechaPromesa);
						}
					}
					break;
				}
			}
		};

		//Escuchador del escaner para TPV
		$rootScope.codigoEscaneado = "";
		$rootScope.keypress = function ($event) {
			var tipo = document.activeElement.type;
			//if($rootScope.isTPV && tipo !="text" && tipo !="number" && tipo !="date" && tipo !="tel" && tipo !="password" && tipo !="email" && tipo !="search"){
			//if(($rootScope.isGhia || $rootScope.isTPV) && tipo !="text" && tipo !="number" && tipo !="date" && tipo !="tel" && tipo !="password" && tipo !="email" && tipo !="search"){
			if (tipo != "text" && tipo != "number" && tipo != "date" && tipo != "tel" && tipo != "password" && tipo != "email" && tipo != "search") {
				if ($event.key == "Enter") {
					//Retira Header identificado en pruebas: Eject
					if ($rootScope.codigoEscaneado.startsWith("Eject")) {
						$rootScope.codigoEscaneado = $rootScope.codigoEscaneado.substr(5);
					}

					if ($rootScope.psFlag == 1) {
						console.log("barcode scan ", $rootScope.codigoEscaneado);
						$rootScope.selectPS.Referencia = $rootScope.codigoEscaneado;
						if (!$scope.$$phase) $scope.$apply();
					} else if ($location.path() == '/telepeajes') {
						$rootScope.ventaTelepeajes.codigo = $rootScope.codigoEscaneado;
						if (!$scope.$$phase) $scope.$apply();
					} else if ($location.path() == '/recargaTA') {
						if (!$scope.$$phase) $scope.$apply();
					} else if ($rootScope.codigoEscaneado.length < 5 || $rootScope.codigoEscaneado.length >= 15 || !(/^\d+$/.test($rootScope.codigoEscaneado)) || !$.isNumeric($rootScope.codigoEscaneado)) {
						alert("Lectura incorrecta, por favor inténtalo nuevamente");
					} else {
						$rootScope.buscarProductoEscaneado($rootScope.codigoEscaneado);
					}
					$rootScope.codigoEscaneado = "";
				}
				else {
					$rootScope.codigoEscaneado += $event.key;
				}
			}
		};

		//Funcionalidad de fiados en común entre ventas y módulo de clientes.
		//Validación para insercion de ciente
		$rootScope.validateClient = function (objectClient) {
			if (objectClient.nombre == "" || objectClient.nombre == null || /^[a-zA-Z0-9- ]*$/.test(objectClient.nombre) == false) {
				return 1;
			}

			if (objectClient.apPaterno == "" || objectClient.apPaterno == null || /^[a-zA-Z0-9- ]*$/.test(objectClient.apPaterno) == false) {
				return 2;
			}

			if (/^[a-zA-Z ]*$/.test(objectClient.apMaterno) == false) {
				return 3;
			}

			if (/^[a-zA-Z ]*$/.test(objectClient.alias) == false) {
				return 4;
			}

			if (objectClient.email != "" && objectClient.email != null) {
				if (!validateEmail(objectClient.email)) {
					return 5;
				}
			}

			if (objectClient.telefonoUnoTemp == "" || objectClient.telefonoUnoTemp == null || /^[0-9- ]*$/.test(objectClient.telefonoUnoTemp) == false
				|| objectClient.telefonoUnoTemp.length != 10) {
				return 6;
			}

			if (objectClient.credito != "" && objectClient.credito != null) {
				if (/^[0-9- ]*$/.test(objectClient.credito) == false) {
					return 7;
				}
			}

			if (objectClient.sexo == "2" || objectClient.sexo == "1"
				|| objectClient.sexo == 2 || objectClient.sexo == 1) {
			} else {
				return 8;
			}

			return 0;
		};

		$rootScope.showErrorMessage = function (errorNumber) {
			switch (errorNumber) {
				case 1:
					$rootScope.warningMessage("Verifique el nombre del Cliente.");
					break;
				case 2:
					$rootScope.warningMessage("Verifique el apellido paterno del Cliente.");
					break;
				case 3:
					$rootScope.warningMessage("Verifique el apellido materno del Cliente.");
					break;
				case 4:
					$rootScope.warningMessage("Verifique el Alias del Cliente.");
					break;
				case 5:
					$rootScope.warningMessage("Verifique el correo del cliente.");
					break;
				case 6:
					$rootScope.warningMessage("Verifique el teléfono del cliente a 10 dígitos.");
					break;
				case 7:
					$rootScope.warningMessage("Verifique el crédito del Cliente.");
					break;
				case 8:
					$rootScope.warningMessage("Verifique el género del Cliente.");
					break;
				default:
					$rootScope.warningMessage("Verifique los datos a ingresar.");
					break;

			}
		};

		function validateEmail(email) {
			var re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
			return re.test(email);
		}

		$rootScope.validateEmail = function (email) {
			var re = /^[-\w.%+]{1,64}@(?:[A-Z0-9-]{1,63}\.){1,125}[A-Z]{2,63}$/i;
			return re.test(email);
		}

		$rootScope.warningMessage = function (message) {
			$scope.messageShow("<strong>¡Alerta!</strong> " + message);
		};

		/*
		*TODO: Obtener consecutivo para cliente nuevo
		*/
		$rootScope.getNextClientId = function () {
			$rootScope.nextClientId = "";
			if (dbSql != null) {
				var arrayData = [];
				var functionSuccessCliente = function (tx, rs) {
					var maxId = "";
					for (var index = 0; index < rs.rows.length; index++) {
						maxId = rs.rows.item(index);
					}

					console.log($scope.TAG_CLIENT_CONTROLLER, maxId.maxCliente);

					if (typeof maxId.maxCliente != 'undefined' && maxId.maxCliente != null && maxId.maxCliente != "0") {
						var result = maxId.maxCliente.split("-");
						var suma = parseInt(result[1]) + 1;
						var date = new Date();
						var dateInMillis = date.getTime();
						$rootScope.nextClientId = (dateInMillis + "-" + suma);
						console.log($scope.TAG_CLIENT_CONTROLLER, $scope.nextClientId);

					} else {
						var date = new Date();
						var dateInMillis = date.getTime();
						$rootScope.nextClientId = (dateInMillis + "-" + 1);
						console.log($scope.TAG_CLIENT_CONTROLLER, $rootScope.nextClientId);
					}

					if (!$rootScope.$$phase) {
						$rootScope.$apply();
					}

				};

				dbSql.makeInDB('SELECT MAX(idCliente) as maxCliente FROM tb_clientes', arrayData, functionSuccessCliente);
				//dbSql.makeInDB('SELECT MAX(idCliente) FROM tb_clientes', [], function(tx, rs){console.log("rs=>", rs)});

			} else {
				console.log($scope.TAG_CLIENT_CONTROLLER, "getNextClientId|null");
			}
		};

		//Funcionalidad de fiados en común entre ventas y módulo de clientes. FIN
		//index of de Array de objetos$scope.arrayObjectIndexOf = function(array, property, valueProperty){
		$rootScope.indexOffArrayObject = function (array, property, valueProperty) {
			for (var i = 0, leng = array.length; i < leng; i++) {
				if (String(array[i][property]) === String(valueProperty)) {
					return i;
				}
			}
			return -1;
		};

		$rootScope.getStringJustify = function (campo, valor) {

			campo = campo.trim();
			valor = valor.trim();
			var longitudTicketTPV = 32

			var derechaJustificado = function (item, digits, key) {
				var lineaParaImprimir = "";
				for (var i = 0; i < digits; i++) {
					lineaParaImprimir += " ";
				}
				lineaParaImprimir += item;
				return key + lineaParaImprimir;
			}

			var maxLength = (campo + valor.trim()).length;

			if (maxLength > longitudTicketTPV) {
				return campo + "\n" + valor + "\n";
			}
			return derechaJustificado(valor, (longitudTicketTPV - maxLength), campo);
		}

		/*
			** Daniel Rodríguez
			** Función para abrir Play Store y actualizar la app.
			*/
		$scope.updateMessage = "Obtener actualización";

		$scope.openPlaystore = function (reportaFinUpdate) {
			window.open("market://details?id=com.ums.pos", "_system");
		};

		/*
		** Daniel Rodríguez
		** Función para limpiar datos con más de 2 meses de antiguedad en BDs.
		*/
		$scope.cleanBD = function () {
			var deferred = $q.defer();
			if (dbSql != null) {
				var functionSuccess = function (msg) {
					console.log('$scope.cleanBD', msg);
				};

				var functionSuccessPromise = function (msg) {
					console.log('$scope.cleanBD', msg);
					console.log("Proceso Grupal Limpíeza de DB exitoso");
					deferred.resolve("Limpíeza de DB exitoso");
				};

				dbSql.makeInDB("DROP TABLE IF EXISTS tb_entradas_caja;", [], functionSuccess("DROP tb_entradas_caja SUCCESS"));
				dbSql.makeInDB("DELETE FROM tb_salidas_detalle_ventas_vm WHERE idventa not in (SELECT id FROM tb_salidas_ventas_vm ORDER BY id DESC Limit 9000);", [], functionSuccess("DELETE tb_salidas_detalle_ventas_vm SUCCESS"));
				dbSql.makeInDB("DELETE FROM tb_reenvio_comprobante WHERE idventa not in (SELECT id FROM tb_salidas_ventas_vm ORDER BY id DESC Limit 9000);", [], functionSuccess("DELETE tb_reenvio_comprobante SUCCESS"));
				dbSql.makeInDB("DELETE FROM tb_salidas_ventas_vm WHERE id not in (SELECT id FROM tb_salidas_ventas_vm ORDER BY id DESC Limit 9000);", [], functionSuccessPromise("DELETE tb_salidas_ventas_vm SUCCESS"));
			}
			return deferred.promise;
		};

		/*
		*	Funcion para medir el tiempo que permanecen en un modulo
		**/
		$scope.startTimeModule = null;
		$scope.startScaningTimeForModule = function () {
			var deferred = $q.defer();
			$scope.$watch('direccion', function (newVal, oldVal) {
				var modulo = $scope.getModuleByUrl(oldVal);

				console.log("newVal", newVal);
				console.log("oldVal", oldVal);
				if (modulo && $scope.getModuleByUrl(newVal) && $scope.startTimeModule) {
					$scope.startTimeModule = new Date();
				}
				if ($scope.startTimeModule == null) {
					$scope.startTimeModule = new Date();
				}
			});
			deferred.resolve("Medidor de Tiempo de por modulo activado");
			return deferred.promise;
		}

		function msToTime(duration) {
			var milliseconds = parseInt((duration % 1000) / 100)
				, seconds = parseInt((duration / 1000) % 60)
				, minutes = parseInt((duration / (1000 * 60)) % 60)
				, hours = parseInt((duration / (1000 * 60 * 60)) % 24);

			hours = (hours < 10) ? "0" + hours : hours;
			minutes = (minutes < 10) ? "0" + minutes : minutes;
			seconds = (seconds < 10) ? "0" + seconds : seconds;

			return hours + ":" + minutes + ":" + seconds + "." + milliseconds;
		}
		/*
		*	Funcion para regresar el nombre del modulo por URL
		**/
		$scope.getModuleByUrl = function (url) {
			switch (String(url)) {

				case "/lista-usuarios":
					return "USUARIOS";
					break;

				case "/registroUsuarios":
					return "USUARIOS";
					break;

				case "/usuario/edicion/password":
					return "USUARIOS";
					break;

				case "/home":
					return "INICIO";
					break;

				case "/sales":
					return "VENTAS";
					break;

				case "/mi-negocio-mosaico":
					return "MI NEGOCIO";
					break;

				case "/corteCaja":
					return "CAJA";
					break;

				case "/mi-negocio-actividad":
					return "REPORTES";
					break;

				case "/mi-negocio-movimientos-bolsa":
					return "BOLSA ELECTRONICA";
					break;

				case "/transacciones-tc":
					return "TRANSACCIONES TC";
					break;

				case "/lista-usuarios":
					return "CAJEROS";
					break;

				case "/clientes":
					return "CLIENTES";
					break;

				case "/inventario_menu":
					return "MENU INVENTARIO";
					break;

				case "/inventario":
					return "INVENTARIO";
					break;

				case "/entradas-inventario":
					return "ENTRADAS DE INVENTARIO";
					break;

				case "/salidas-inventario":
					return "SALIDAS DE INVENTARIO";
					break;

				case "/inventario_ajustes":
					return "AJUSTES INVENTARIO";
					break;

				case "/inventario_registro":
					return "HISTORIAL";
					break;

				case "/retos":
					return "RETOS";
					break;

				case "/ofertas":
					return "OFERTAS";
					break;

				case "/ofertas_tontas":
					return "OFERTAS MAYORISTAS";
					break;

				case "/bolsa-electronica":
					return "BOLSA ELECTRONICA";
					break;

				case "/red-vm":
					return "RED VM";
					break;

				case "/credito":
					return "CREDITOS";
					break;

				case "/notificaciones":
					return "NOTIFICACIONES";
					break;

				case "/bolsa_fabricante":
					return "BOLSA FABRICANTE";
					break;


			}
		}

		/**
		* Redirect mosaico mi negocio
		* @author oreyes
		* @since 17/08/2017
		*/
		$scope.redirect = function (path, name, id) {
			if (path == "/corteCaja" && !$rootScope.networkStatusConnection) {
				$("#sinNetWorkRetos").modal("show");
				return;
			}
			$location.path(path);
		};

		/**
		* Redirect menu hamburguesa, es Main porque se utiliza implementacion de envento ViewContent nativa de fabric.
		*
		* @author oreyes
		* @since 18/08/2017
		*/
		$scope.redirectMain = function (path, name, id) {
			if (path == "/suscripcion_vigencia") {
				try {
					resetMenu();
				} catch (e) {
					console.log("No se pudo cerrar el menu");
				}
			}

			$rootScope.elementsVid = [];
			//Validar la conexion a internet para webview de chat
			if (path == "/chat-bot" && !$rootScope.networkStatusConnection) {
				$("#sinNetWorkRetos").modal("show");
				return;
			}

			if ((path == "/retos" || path == "/red-vm" || path == "/recargaTA") && !$rootScope.networkStatusConnection) {
				$("#sinNetWorkRetos").modal("show");
				return;
			}

			if ((path == "/videoTutoriales") && $rootScope.networkStatusConnection) {
				if ($scope.urlYoutube == "") {
					$scope.messageShow("La lista no se encuentra disponible por el momento");
				} else {
					window.open($scope.urlYoutube, '_system');
				}
				return;
			}
			if (infoService.idTienda == null) {
				alert("Acción no disponible.");
				return;
			}
			$location.path(path);
		};

		/**
		* Agregar Monedero Modal
		*/
		$scope.monedero = {};
		$scope.monedero.idFabricante = "1";
		$rootScope.checkTerminosModelo = false;
		$scope.modalAgregarMonedero = function (monedero) {
			$scope.monedero.numeroSAP = "";
			if (monedero == null) {
				$scope.monedero.idFabricante = "1";
				$scope.disableFab = false;
			} else if (monedero == "VM-BAT") {
				$scope.disableFab = true;
				$scope.monedero.idFabricante = "1";
			} else if (monedero == "VM-MODELO") {
				$scope.disableFab = true;
				$scope.monedero.idFabricante = "2";
			}
			$scope.modalAgregarMonederoShow();
			if (!$scope.$$phase) $scope.$apply();
		};

		$scope.modalAgregarMonederoShow = function () {
			modalAgregarMonederoShow = false;
			$('#modal-agregar-monedero').modal('show');
		};

		$scope.modalSAPticket = function () {
			$('#modal-sap-ticket').modal('show');
		};

		$scope.closeModalSAPticket = function () {
			$('#modal-sap-ticket').modal('hide');
		};

		$scope.closeModalAgregarMonedero = function () {
			$('#modal-agregar-monedero').modal('hide');
			$scope.ejecutaProcesoModal();
			$scope.monedero.numeroSAP = "";
			$scope.monedero.idFabricante = "1";
		};

		$rootScope.pintarAyuda = function () {
			if ($rootScope.direccion == '/sales') {
				$('#modalAyudaVentas').modal('show');
				pintarAyudaVentas();
				return;
			}
			if ($rootScope.direccion == '/home') {
				$('#modalAyudaHome').modal('show');
				pintarAyudaHome();
				return;
			}
			if ($rootScope.direccion == '/inventario_menu') {
				$('#modalAyudaInventario').modal('show');
				pintarAyudaInventario();
				return;
			}
			if ($rootScope.direccion == '/retos') {
				$('#modalAyudaRetos').modal('show');
				pintarAyudaRetos();
				return;
			}
			if ($rootScope.direccion == '/mi-negocio-mosaico') {
				$('#modalAyudaMiNegocio').modal('show');
				pintarAyudaMiNegocio();
				return;
			}
			if ($rootScope.direccion == '/ofertas') {
				$('#modalAyudaOfertas').modal('show');
				pintarAyudaOfertas();
				return;
			}
		};


		$rootScope.urlYT = "";
		$rootScope.tituloCanal = "";
		$rootScope.showYouTube = function () {
			window.open($rootScope.urlYT, '_system');
		}

		$rootScope.buscarCanal = function (modulo) {
			firebase.database().ref("configuraciones/canal/" + modulo + "/media").once("value", function (snapshot) {
				if (snapshot.val() != null && snapshot.val() != undefined && snapshot.val() != 'undefined') {
					$rootScope.tituloCanal = snapshot.val().titulo;
					$rootScope.urlYT = snapshot.val().url;
				}
			});
		}

		$rootScope.mostrarCanal = function () {

			if ($rootScope.direccion == '/sales') {
				$rootScope.buscarCanal('ventas');
				return true;
			}
			if ($rootScope.direccion == '/home') {
				$rootScope.buscarCanal('home')
				return true;
			}
			if ($rootScope.direccion == '/inventario_menu') {
				$rootScope.buscarCanal('inventario_menu');
				return true;
			}
			if ($rootScope.direccion == '/retos') {
				$rootScope.buscarCanal('retos');
				return true;
			}
			if ($rootScope.direccion == '/mi-negocio-mosaico') {
				$rootScope.buscarCanal('mi-negocio-mosaico');
				return true;
			}
			if ($rootScope.direccion == '/ofertas') {
				$rootScope.buscarCanal('ofertas');
				return true;
			}
			if ($rootScope.direccion == '/bolsa_fabricante') {
				$rootScope.buscarCanal('bolsa_fabricante');
				return true;
			}
			return false;
		}


		$rootScope.mostrarAyuda = function () {
			if ($rootScope.direccion == '/sales') {
				return true;
			}
			if ($rootScope.direccion == '/home') {
				return true;
			}
			if ($rootScope.direccion == '/inventario_menu') {
				return true;
			}
			if ($rootScope.direccion == '/retos') {
				return true;
			}
			if ($rootScope.direccion == '/mi-negocio-mosaico') {
				return true;
			}
			if ($rootScope.direccion == '/ofertas') {
				return true;
			}
			if ($rootScope.direccion == '/bolsa_fabricante') {
				return true;
			}
			return false;
		};

		$rootScope.mostrarVideo = function () {
			if ($rootScope.isTPV) {
				return false;
			}
			if ($rootScope.direccion == '/sales') {
				return true;
			}

			if ($rootScope.direccion == '/retos') {
				return true;
			}

			if ($rootScope.direccion == '/bolsa_fabricante') {
				return true;
			}
			return false;
		};

		$rootScope.mostrarBrocheta = function () {
			if ($rootScope.direccion == '/sales') {
				return true;
			}
			if ($rootScope.direccion == '/home') {
				return true;
			}
			if ($rootScope.direccion == '/inventario_menu') {
				return true;
			}
			if ($rootScope.direccion == '/retos') {
				return true;
			}
			if ($rootScope.direccion == '/mi-negocio-mosaico') {
				return true;
			}
			if ($rootScope.direccion == '/ofertas') {
				return true;
			}
			if ($rootScope.direccion == '/notificaciones') {
				return true;
			}
			if ($rootScope.direccion == '/ofertas_tontas') {
				return true;
			}
			if ($rootScope.direccion == '/bolsa_fabricante') {
				return true;
			}
			if ($rootScope.direccion == '/planesTelcel') {
				return true;
			}
			if ($rootScope.direccion == '/planesPreferenciales') {
				return true;
			}
			if ($rootScope.direccion == '/credito') {
				return true;
			}
			if ($rootScope.direccion == '/entradas-inventario') {
				return true;
			}
			if ($rootScope.direccion == '/salidas-inventario') {
				return true;
			}
			if ($rootScope.direccion == '/inventario_ajustes') {
				return true;
			}
			if ($rootScope.direccion == '/inventario_registro') {
				return true;
			}
			if ($rootScope.direccion == '/recargaTA') {
				return true;
			}
			if ($rootScope.direccion == '/pagoServicio') {
				return true;
			}
			if ($rootScope.direccion == '/tarjetas-electronicas') {
				return true;
			}
			// if($rootScope.direccion == '/pedidos'){
			// 	return true;
			// }
			return false;
		};

		$scope.openTerminosModelo = function () {
			window.open("http://vmtechmex.net:8082/privacidad.html", '_system');
		};

		$scope.closeModalTerminosModelo = function () {
			$('#modal-terminos-modelo').modal('hide');
			$rootScope.checkTerminosModelo = false;
		};

		$scope.agregarFabricante = function () {

			if (String($scope.monedero.numeroSAP).length > 0) {

				if ($scope.monedero.idFabricante == 2 && !$rootScope.checkTerminosModelo) {
					$('#modal-terminos-modelo').modal('show');
				} else {
					$('#modalLoading').modal('show');

					var failFunction = function (msg) {
						//console.log("Se va a cerrar la capa gris por 10912");
						$('#modalLoading').modal('hide');
						$scope.messageShow(msg);
					};

					var paramsFabricante = {};
					if ($scope.monedero.idFabricante == 1) {
						paramsFabricante.idCadena = 2;
						paramsFabricante.idParametro = 2;
					} else if ($scope.monedero.idFabricante == 2) {
						$scope.closeModalTerminosModelo();
						paramsFabricante.idCadena = 4;
						paramsFabricante.idParametro = 4;
					}

					var functionSuccess = function (paramEncripter) {

						$scope.param = paramEncripter;

						var cont = {
							"idTienda": idTienda,
							"idCadena": paramsFabricante.idCadena,
							"idParametro": paramsFabricante.idParametro,
							"noSap": String($scope.monedero.numeroSAP)
						};

						var fSuccess = function (contEncripter) {

							var successTransaction = function (objService) {

								if (objService.response.error && objService.response.error != "false") {
									failFunction("¡Error " + objService.response.idError + "! " + objService.response.msg);
								} else {
									$scope.closeModalAgregarMonedero();
									// $scope.failFunction(objService.response.msg);
								}
							}

							var request = {
								"request": {
									"param": $scope.param,
									"cont": contEncripter
								}
							};

							servicioPOSTGeneral("afiliacionSap", JSON.stringify(request), successTransaction, failFunction);
						};

						encriptarThread(JSON.stringify(cont), fSuccess, failFunction, null, null, infoService.key);
					};

					var param = {
						"IdUsuario": parseInt(infoService.idUsuarioOrigen),
						"IdDisp": infoService.macAddress,
						"IdOperacion": "8",
						"Cifrado": true,
						"idApp": infoService.idAppMovil,
						"AppVersion": infoService.versionApp
					};

					encriptarThread(JSON.stringify(param), functionSuccess, failFunction);
				}

			} else {
				$scope.messageShow("Por favor introduce un número SAP.");
			}

		};

		/*
		* Obtener configuraciones de FB para el pago con tarjetas (Banda, CVV, QPay) para TPV
		* Alex 28/12/2017
		*/
		$scope.bndTpvConfig = {};

		$scope.getConfigTPVFB = function () {
			console.log("proceso individual getConfigTPVFB");
			var deferred = $q.defer();
			var ref = firebase.database().ref();
			var syncObject_ventaSin = ref.child("configuraciones/tpv/banderas/");
			syncObject_ventaSin.once('value', function (snap) {
				if (snap.val() != null) {
					$scope.bndTpvConfig = snap.val();
				}
				console.log("Proceso Info Principal Carga Exitosa de configuracionTPV");
				deferred.resolve("Carga Exitosa de configuracionTPV");
			});
			return deferred.promise;
		}

		$scope.closeVideoTut = function () {

			$('#videot').attr("src", "");
			$('#modal-bigVid-sales').modal('hide');
			$rootScope.blockBackkeyDown = true;
		}
		/*
		* Función para quitar acentos para las impresiones de Vouchers
		*/
		$scope.removeAccents = function (t) {
			á = "a"; é = "e"; í = "i"; ó = "o"; ú = "u"; ñ = "n"; ä = "a"; ë = "e"; ï = "i"; ö = "o"; ü = "u";
			acentos = /[áéíóúñäëïöü]/g;
			return t.replace(acentos,
				function ($1) {
					return eval($1)
				}
			)
		}

		$rootScope.removeAccents = $scope.removeAccents;

		/*
		* Función para cargar la configuración de secciones de mi negocio
		*/
		$scope.loadConfigurationME = function () {
			$rootScope.sectionAddTA = false;
			if ($rootScope.configME && $rootScope.configME.secciones) {
				$rootScope.sectionAddTA = ($scope.configuracionesTienda && $scope.configuracionesTienda.me && $scope.configuracionesTienda.me.agregarTarjeta && $scope.configuracionesTienda.me.agregarTarjeta.estatus) ? true : false;
				$rootScope.sectionPayNet = ($rootScope.configME.secciones.payNet.estatus) ? true : false;
				issuerpaynet = ($rootScope.configME.secciones.payNet.issuer) ? $rootScope.configME.secciones.payNet.issuer : issuerpaynet;
				$rootScope.sectionBancomer = ($rootScope.configME.secciones.bancomer.estatus) ? true : false;
				$rootScope.sectionOxxo = ($rootScope.configME.secciones.oxxo.estatus) ? true : false;
				$rootScope.sectionBanorte = ($rootScope.configME.secciones.banorte.estatus) ? true : false;
				$rootScope.sectionBancomerTransferencias = ($rootScope.configME.secciones.bbvaTransferencia.estatus) ? true : false;
				$rootScope.accountBanorte = ($rootScope.configME.secciones.banorte.datosCuenta.cuenta) ? $rootScope.configME.secciones.banorte.datosCuenta.cuenta : "Error al cargar la información.";
				$rootScope.clabeBanorte = ($rootScope.configME.secciones.banorte.datosCuenta.clabe) ? $rootScope.configME.secciones.banorte.datosCuenta.clabe : "Error al cargar la información.";
				$rootScope.accountBanorteName = ($rootScope.configME.secciones.banorte.datosCuenta.nombre) ? $rootScope.configME.secciones.banorte.datosCuenta.nombre : "Error al cargar la información.";
				$rootScope.nameCompany = ($rootScope.configME.nombreEmpresa) ? $rootScope.configME.nombreEmpresa : "ULTIMATE MOBILE SOLUTIONS SAPI DE CV";
				$rootScope.numberCompany = ($rootScope.configME.telefonoEmpresa) ? $rootScope.configME.telefonoEmpresa : "+55 477443334";
				//Para BBVA Transferencias
				$rootScope.accountBBVA = ($rootScope.configME.secciones.bbvaTransferencia.datosCuenta.cuenta) ? $rootScope.configME.secciones.bbvaTransferencia.datosCuenta.cuenta : "Error al cargar la información.";
				$rootScope.clabeBBVA = ($rootScope.configME.secciones.bbvaTransferencia.datosCuenta.cuenta) ? $rootScope.configME.secciones.bbvaTransferencia.datosCuenta.clabe : "Error al cargar la información.";
				$rootScope.accountBBVAName = ($rootScope.configME.secciones.bbvaTransferencia.datosCuenta.cuenta) ? $rootScope.configME.secciones.bbvaTransferencia.datosCuenta.nombre : "Error al cargar la información.";
			}
		}

		$scope.modal_ayuda = function () {
			$rootScope.blockBackkeyDown = true;
			$rootScope.blockBackkeyDownAccion = 1;
			$('#modalHelp').modal('show').on('hidden.bs.modal', function () {
				$rootScope.blockBackkeyDown = false;
			});
		}

		$scope.closeModalHelp = function () {
			$('#modalHelp').modal('hide');
		}

		$scope.callFunction = function () {
			let phone = "" + parseInt('5526014464');
			window.plugins.CallNumber.callNumber(function () { console.log('callaing cellphone') }, function () { console.log('error calling cellphone') }, phone, true);
		};

		$scope.whatsAppHelp = function () {
			let messageToShare = "Hola!,%20requiero%20ayuda.Mi%20ID%20de%20tienda%20es%20" + idTienda;
			window.open("https://api.whatsapp.com/send?l=pt_br&phone=5215561916097&text=" + messageToShare, "_system");
		};

		$scope.modalPortal = function () {
			var refModalPortal = "";
			if ($rootScope.isTPV) {
				refModalPortal = firebase.database().ref("configuraciones/tpv/modalPortal");
			}
			else if ($rootScope.isiOS) {
				refModalPortal = firebase.database().ref("configuraciones/appd00iOS/modalPortal");
			}
			else {
				refModalPortal = firebase.database().ref("configuraciones/appd00/modalPortal");
			}
			refModalPortal.once('value', function (snap) {
				if (snap.exists()) {
					let dataModalPortal = snap.val();
					if (dataModalPortal.activo) {
						$rootScope.urlModalPortal = $sce.trustAsResourceUrl(dataModalPortal.url);
						$('#modalPortal').modal({ backdrop: 'static', keyboard: false, closeOnEscape: false }).on('hidden.bs.modal', function () {
							$rootScope.blockBackkeyDown = false;
						});
						var iframe = $("#iframeModalPortal");
						iframe.on("load", function () {
							var allAs = iframe.contents().find("a[target=_blank]");

							allAs.on("click", function (e) {

								e.preventDefault();

								var url = this.href;

								window.open(url, "_system");

							});

						});
					}
					else {
						console.log("No esta activo modal Portal")
						$scope.ejecutaProcesoModal();
					}
				}
				else {
					$scope.ejecutaProcesoModal();
				}
			});
		}

		$scope.closeModalPortal = function () {
			$('#modalPortal').modal("hide");
			$scope.ejecutaProcesoModal();
		}

		$rootScope.updateTAcatalog = function (versionTA, isPromesa) {
			if (isPromesa)
				$scope.deferredSync = $q.defer();

			var refVersionTA = firebase.database().ref("catalogos/" + idAppMovil + "/TA");
			refVersionTA.once("value", function (snapshot) {
				if (snapshot.exists()) {
					var insertCatalog = function () {
						var objectCatalog = Object.keys(snapshot.val());

						var functionSuccess = function (tx, rs) {
							if (rs.rowsAffected > 0)
								console.log("$scope.downloadCatalogs", "Versión Catalogos TA Actualizada");
						};

						objectCatalog.forEach(function (item) {
							var objRole = {
								'id': item,
								'carrier': snapshot.child(item).val().carrier,
								'image': snapshot.child(item).val().image,
								'tipoDeTransaccion': snapshot.child(item).val().tipoDeTransaccion,
								'comision': snapshot.child(item).val().comision
							};
							dbSql.insertOrReplaceRow("tb_carries", objRole, functionSuccess);

							var objectMontos = Object.keys(snapshot.child(item).val().montos);
							objectMontos.forEach(function (item2) {
								var objMonto = {
									'id_carrier': item,
									'monto_TA': snapshot.child(item).child("montos").child(item2).val()
								};

								dbSql.insertOrReplaceRow("tb_montos_ta_banca", objMonto, functionSuccess);
							});
						});

						if (isPromesa) {
							setTimeout(function () {
								factoryExample.service2();
							}, 1000);
							$scope.deferredSync.resolve("Actualización de catalogo TA");
						} else {
							//Actualiza la version en la TABLA
							setTimeout(function () {
								factoryExample.service2();
							}, 3000);
							dbSql.makeInDB("update VersionInformation set versionTA = '" + versionTA + "';", null, null, (isPromesa) ? $scope.deferredSync.reject : null);
						}

					};
					dbSql.makeInDB("DELETE FROM tb_montos_ta_banca;", [], null, (isPromesa) ? $scope.deferredSync.reject : null);
					dbSql.makeInDB("DELETE FROM tb_carries;", [], insertCatalog, (isPromesa) ? $scope.deferredSync.reject : null);
				} else if (isPromesa) {
					$scope.deferredSync.resolve("Actualización de catalogo TA");
				}
			});

			if (isPromesa)
				return $scope.deferredSync.promise;
		};

		// Carga de mapa
		$rootScope.isMapGoogle = true;
		$scope.cargarGooogleMaps = function () {
			var deferred = $q.defer();

			let mapService = {
				key: "AIzaSyCuHhzK4mId8bg3DhUZVf38a2YyW_im0DU"
			}
			if ($rootScope.isMapGoogle) {
				var deferred = $q.defer();
				var my_awesome_script = document.createElement('script');

				my_awesome_script.setAttribute('src', 'https://maps.googleapis.com/maps/api/js?key=' + mapService.key + '&sensor=false&language=es');

				document.head.appendChild(my_awesome_script);
				console.log("Proceso Grupal Carga Google Maps Exitoso");
				deferred.resolve("Carga Google Maps Exitoso");
				$rootScope.isMapGoogle = false;
			} else {
				deferred.resolve();
			}
			return deferred.promise;
		}

		getTimeStamp = function () {
			var d = new Date,
				dformat = [d.getFullYear(),
				twoDigitNumber(d.getMonth() + 1),
				twoDigitNumber(d.getDate())].join('-') + ' ' +
					[twoDigitNumber(d.getHours()),
					twoDigitNumber(d.getMinutes()),
					twoDigitNumber(d.getSeconds())].join(':');
			return dformat;
		}

		//Función para remplazar espacios en blanco
		$scope.replaceText = function (text, search, replace) {
			return text.replace(search, replace);
		}

	}]);
