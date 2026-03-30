var urlsDynamicBar = ["views/minegocio_mosaico.html","views/minegocio_actividad.html",
"includes/caja/entrada_salidaCaja.html","views/minegocio_movimientos_bolsa.html",
"components/usuarios/usuarios-lista.html","views/transacciones-qpay.html","includes/clientes/modal_new_client.html","views/Inventario/inventario_menu.html", "views/minegocio_new.html",
"views/Creditos/credito.html","views/Creditos/kubo/pagoConsulta.html","views/Creditos/kubo/tablaPagos.html","views/Creditos/fincaja/pagoConsulta.html","views/Creditos/fincaja/tablaPagos.html"
 ,"includes/sales/inventorySection2.html","views/retos_v2.html","views/bolsa_fabricante.html","views/PlanesTelcel/planesTelcel.html","views/PlanesTelcel/planesPreferenciales.html","views/bolsa_recargas.html",
 "includes/inventario/modals_inventario.html","modal/inventario.html","modal/general.html","views/notificaciones.html","modal/ofertas.html","views/reporte_deposito_view.html","modal/retos.html","views/Inventario/inventario_registro.html",
 "modal/monedero.html","views/recarga_tarjetas.html","views/reporte_deposito_oxxo.html"
];

var urlsHiddenBar = ["views/perfil.html"];

var actionDynamicBar=["movimientosInventario"];

var urlsPremium=["views/sales.html","views/Inventario/inventario_entradas.html","views/Inventario/inventario_salidas.html"];

var joyrideUrl = ["ng-joyride-title-tplv1.html","ng-joyride-tplv1.html"];

angular.module('interceptors.auth', [])
.factory('authInterceptor', ['$window','$rootScope','$location', '$injector','interceptorService',
	function($window,$rootScope, $location, $injector,interceptorService) {

	return {
		'request': function(request) {

      var messageShow = function(msg, time){
        $(".div_error_message").html(msg);
        navigator.vibrate(60);
        $(".div_error").slideDown( "slow" );
        var tiempo = 4000;
        if(time) tiempo = time;
        setTimeout(function(){
          $(".div_error").slideUp( "slow" );
        }, tiempo);
      };

			if(!$rootScope.urlDiscard){
				$rootScope.urlDiscard = [];
				$rootScope.action = [];
			}

      if(request.url === "views/bolsa_fabricante.html" && !$rootScope.configME.estatus){
         $location.path("/home");
         messageShow("¡Módulo no disponible!",2000);

      } else if(request.url === "views/bolsa_recargas.html" && !$rootScope.configME.estatusRecarga){
        $location.path("/home");
        messageShow("¡Módulo no disponible!",2000);
      }

      if(urlsPremium.indexOf(request.url) >= 0 && !infoService.suscripcion.esVigente) {
        console.warn('Auth interceptor executed Request**** 2', urlsDynamicBar.indexOf(request.url));
        $location.path("/suscripcion_vigencia");
      }else if(urlsPremium.indexOf(request.url) >= 0 && infoService.suscripcion.esVigente){
        //Refresca la informacion de suscripcion
  			$rootScope.getSubscription();
      }

      if(joyrideUrl.indexOf(request.url) < 0)
      {
  			console.warn('Auth interceptor executed Request**** ', request.url);
  			if(urlsDynamicBar.indexOf(request.url) >= 0) {
  				console.warn('Auth interceptor executed Request**** 2', urlsDynamicBar.indexOf(request.url));
  				$('.dinamicNavBar').css("display","none");
  				$('.dinamicNavBar2').css("display","block");
  				$("#dynamicIcon").show();
  				if(request.url != "modal/general.html")
  					setElements(request.url);

  			}else if(urlsHiddenBar.indexOf(request.url) >= 0) {
  				$('.dinamicNavBar').css("display","none");
  				$('.dinamicNavBar2').css("display","none");
  			}else if(request.url == "index.html" && request.data.action && actionDynamicBar.indexOf(request.data.action) >=0)
  			{
  				$('.dinamicNavBar').css("display","none");
  				$('.dinamicNavBar2').css("display","block");
  				setElementsAction(request.data.action);
  			}else {
  				$('.dinamicNavBar').css("display","block");
  				$('.dinamicNavBar2').css("display","none");
  			}
     }
			// manejo de logica por perfil
			if (request.url == "index.html" && request.data.action &&  $rootScope.indexOffArrayObject($rootScope.urlDiscard,"url",request.data.action) !== -1) { //actionButton.indexOf(request.data.action)
				$rootScope.action = $rootScope.urlDiscard[$rootScope.indexOffArrayObject($rootScope.urlDiscard,"url",request.data.action)].dataHtml;
			  console.warn("Accion del boton no valida");
			} else if ($rootScope.indexOffArrayObject($rootScope.urlDiscard,"url",request.url) === -1) {
			  return request;
			}else {
				$rootScope.action = $rootScope.urlDiscard[$rootScope.indexOffArrayObject($rootScope.urlDiscard,"url",request.url)].dataHtml;
			}
		},

		'response' : function(response) {
			console.warn('Auth interceptor executed Response**** ', response);
			return response;
		},

		'responseError' : function(responseError){
			console.warn('Auth interceptor executed ResponseError**** ', responseError);
			//interceptorService.authenticate();
			if($rootScope.action !== ""){
				var config = {
					data :$rootScope.action,
					status : 200,
					statusText : "OK"
				};
				// //interceptorService.authenticate();
				return config;
				//return responseError;
			}else{
				alert("No tienes privilegios de acceso");
			}

		}
	};
}]);


function setElements(view){

	switch (urlsDynamicBar.indexOf(view)) {
		case 0: setHeaderItems("img/"+varProyect+"/iconos_header/mi_negocio_icono.svg","Negocio","rgb(11, 89, 171)","rgb(5, 76, 128)","#/home");
			break;

		case 1: setHeaderItems("img/"+varProyect+"/iconos_header/reportes_icono_header.svg","Reportes","#2196F3","#1E88E5","#/mi-negocio-mosaico");
			break;

		case 2: setHeaderItems("img/"+varProyect+"/iconos_header/corte_caja_icono_header.svg","Corte de caja","#3D4FBA","#3747B1","#/mi-negocio-mosaico");
			break;

		case 3: setHeaderItems("img/"+varProyect+"/iconos_header/movimientos_icon.svg","Monedero","#2E7D32","#1B5E20","#/bolsa_fabricante");
			break;

		case 4: setHeaderItems("img/"+varProyect+"/iconos_header/cajeros_icono_header.svg","Cajeros","#8F0500","#400500","#/mi-negocio-mosaico");
			break;

		case 5: setHeaderItems("img/"+varProyect+"/iconos_header/transacciones_tc_icono_header.svg","Tarjeta de crédito","#8BC34A","#7CB342","#/mi-negocio-mosaico");
				break;

		case 6: setHeaderItems("img/"+varProyect+"/iconos_header/clientes_icono_header.svg","Clientes fiados","#DF3C2F","#CE322A","#/mi-negocio-mosaico");
				break;

		case 7: setHeaderItems("img/"+varProyect+"/iconos_header/inventario_icono.svg","Inventario","#03355D","#032A4F","#/home");
					break;

		case 8: setHeaderItems("img/"+varProyect+"/iconos_header/mi_negocio_icono.svg","Negocio","#2196F3","#1E88E5","#/mi-negocio-mosaico");
				break;

		case 9: setHeaderItems("img/"+varProyect+"/iconos_header/creditos_icono.svg","Crédito","#1A233A","#01405D","#/home");
				break;

		case 10: setHeaderItems("img/"+varProyect+"/iconos_header/creditos_icono.svg","Crédito","#1A233A","#01405D","#/credito");
				break;

		case 11: setHeaderItems("img/"+varProyect+"/iconos_header/creditos_icono.svg","Crédito","#1A233A","#01405D","#/pagoConsulta-kubo");
				break;

		case 12: setHeaderItems("img/"+varProyect+"/iconos_header/creditos_icono.svg","Crédito","#1A233A","#01405D","#/credito");
				break;

		case 13: setHeaderItems("img/"+varProyect+"/iconos_header/creditos_icono.svg","Crédito","#1A233A","#01405D","#/pagoConsulta-fincaja");
				break;

		 case 14: setHeaderItems("img/"+varProyect+"/iconos_header/inventario_icono.svg","Inventario","#1A233A","#01405D","#/inventario_menu");
		 		break;
    case 15:
        setHeaderItems("img/"+varProyect+"/iconos_header/retos_icon.svg","Retos","#1A233A","#01405D","#/home");
           break;

    case 16: setHeaderItems("img/"+varProyect+"/iconos_header/movimientos_icon.svg","Monedero","#2E7D32","#1B5E20","#/retos");
				  break;

	case 17: setHeaderItems("img/"+varProyect+"/iconos_header/telcel_icon.svg","Planes Telcel","#145798","#1A233A","#/home");
	break;

	case 18: setHeaderItems("img/"+varProyect+"/iconos_header/telcel_icon.svg","Planes Telcel","#145798","#1A233A","#/home");
	break;

	case 19: setHeaderItems("img/"+varProyect+"/iconos_header/movimientos_icon.svg","Monedero","#2E7D32","#1B5E20","#/bolsa_fabricante");
	break;

  case 20: setHeaderItems("img/"+varProyect+"/iconos_header/inventario_icono.svg","Inventario","#1A233A","#01405D","#/inventario_menu");
         break;
 case 21: setHeaderItems("img/"+varProyect+"/iconos_header/inventario_icono.svg","Inventario","#03355D","#032A4F","#/home");
       break;
case 23: setHeaderItems("img/"+varProyect+"/iconos_header/notificaciones_icono.svg","Notificaciones","#03355D","#032A4F","#/home");
      break;

case 24: setHeaderItems("img/"+varProyect+"/iconos_header/ofertas_icon.svg","Ofertas","#03355D","#032A4F","#/home");
         break;
 case 25: setHeaderItems("img/"+varProyect+"/iconos_header/movimientos_icon.svg","Monedero","#2E7D32","#1B5E20","#/bolsa_fabricante");
    break;
case 26:setHeaderItems("img/"+varProyect+"/iconos_header/retos_icon.svg","RETOS","#1A233A","#01405D","#/home");
     	break;
      case 27:setHeaderItems("img/"+varProyect+"/iconos_header/historial_icon.svg","Historial","#1A233A","#01405D","#/home");
           	break;
      case 28: setHeaderItems("img/"+varProyect+"/iconos_header/movimientos_icon.svg","Monedero","#2E7D32","#1B5E20","#/bolsa_fabricante");
  			break;

    case 29: setHeaderItems("img/"+varProyect+"/iconos_header/movimientos_icon.svg","Monedero","#2E7D32","#1B5E20","#/bolsa_fabricante");
    break;

    case 30: setHeaderItems("img/"+varProyect+"/iconos_header/movimientos_icon.svg","Monedero","#2E7D32","#1B5E20","#/bolsa_recargas");
    break;

		default: console.log("nada");

	}
}

function setElementsAction(action){
	switch (actionDynamicBar.indexOf(action)) {
		case 0: setHeaderItems("img/"+varProyect+"/iconos_header/inventario_icono.svg","Inventario","#03355D","#032A4F","#/home");
					break;
		default: console.log("nada");

	}
}

function setHeaderItems(imgSrc, titleSrc,colorFrom,colorTo,hrefBack){
	console.log("colors",colorFrom);
			var img = document.getElementById('imgDynamic');
			img.src = imgSrc;
			var title = document.getElementById('titleBar');
			title.innerHTML = titleSrc;
			var title = document.getElementById('titleBarDiv');
			if(titleSrc.length > 17)
				title.style.fontSize = "1.1em";
			else
		     	title.style.fontSize = "1.3em";
			var a = document.getElementById('back-Bar');
			a.href = hrefBack;
}
