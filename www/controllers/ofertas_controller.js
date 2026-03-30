
app.filter('estatusLabel', function() {
    return function(val) {

		// Constantes declaradas para los estatus de las ofertas.
		var OFERTA_ACTIVADA = 2;
		var OFERTA_DESACTIVADA = 4;
		var OFERTA_BLOQUEADA = 5;

		if (val === OFERTA_ACTIVADA) {
			return 'Activada';
		} else if (val === OFERTA_DESACTIVADA) {
			return 'Desactivada';
		} else if (val === OFERTA_BLOQUEADA) {
			return 'Bloqueada';
		} else {
			return null;
		}
    };
});

app.controller('ofertasController', function($scope, $location, $rootScope,$modalVM,factoryDownload){
	/**
	 * Habilita la rotación únicamente en dispositivos ios.
	 * Return true para habilitar o Return false para deshabilitar.
	 */
	window.shouldRotateToOrientation = function(degrees) {
 		return true;
	};

	$rootScope.backHeader=function(){
		window.location = "#home";
	};

	$rootScope.direccion = $location.path();

	//Hide Sidebar
	//$(".sidebar-right").removeClass("sidebar-open");

	document.addEventListener("deviceready", ofertasReady, false);

  $scope.storeImages = cordova.file.dataDirectory;


	function ofertasReady(){

		if(window.localStorage.getItem("ayudaOfertas")==null){
	      setTimeout($rootScope.pintarAyuda,1000);
	      window.localStorage.setItem("ayudaOfertas",true);
	    }

		dev_width = screen.width;
		dev_height = screen.height;
		var parent_container_height = dev_height - 80;
		$(".ofertas-container").height(parent_container_height);
		$(".ofertas-container").css("overflow", "scroll");
        window.addEventListener("orientationchange", function orientationChange(e) {
         	var orientation = "portrait";

         	if(window.orientation == -90 || window.orientation == 90){
	        	orientation = "landscape";
         	}

		 	$(".general-container").height(dev_height - 80);

     	}, true);

     	getOfertas();
	};

	/**
	 * Obtiene la ruta del sistema de archivos.
	 * @author esuarez
	 */
	$scope.getDataDirectory = function() {
		// file:///data/data/com.virtualmarket.fabrica.appd00/files/
		$scope.dataDirectory = cordova.file.dataDirectory;
		//console.log('$scope.dataDirectory', $scope.dataDirectory);
	};

	/**
	 * Obtiene las ofertasd de firebase.
	 * @author esuarez
	 */
	function getOfertas(){
		PluginOfertas.getAllPromotions(function(arrayOfertas){
			console.log("prueba ofertas",arrayOfertas);
			$scope.arrayOfertas = $.parseJSON(arrayOfertas);
			$scope.arrayOfertasOriginal = angular.copy($scope.arrayOfertas);
			console.log('$scope.arrayOfertas', $scope.arrayOfertas);
			$scope.getListFabricante();
		});
	}

  $scope.downloadImageOferta = function(urlImg){
         $rootScope.downloadImageOfertas(urlImg);
	};
	/*Inicializa variables de filtro*/
	$scope.filtro = {};
	$scope.filtro.estado = 0;
	$scope.filtro.fabricante = [];
	$scope.filtro.fabricante[0] = true;

	$scope.getListFabricante = function()
	{
		$scope.fabricantesList = [];
		$.each($scope.arrayOfertas,function(indexOfer,valueOfer){
			if($scope.fabricantesList.indexOf(valueOfer.ofertaDetallistaBean.fabId) == -1)
				$scope.fabricantesList.push(valueOfer.ofertaDetallistaBean.fabId);
		});

		$scope.filtroFabricante = [];

		$.each($scope.fabricantesList,function(indexFab,valueFab){
			var refFabricante = firebase.database().ref("catalogos/fabricantes/" + valueFab).once("value",function(snapshot){
				var dataFab=snapshot.val();
				if(dataFab != null)
				{
					var dataFiltroFab = {
						"idFab"	:	valueFab,
						"imgFab":	dataFab.logoFab,
						"nombre":	dataFab.nombre
					}
					$scope.filtroFabricante.push(dataFiltroFab);
					if (!$scope.$$phase) $scope.$apply();
				}
			});
		});
	}

	/********************************************
	*	@date: 05-09-2017						*
	*	@author: ngarcia						*
	*											*
	*	Funcion para desmarcar todos los 		*
	*   elementos y marcar solo el de "Todos"	*
	*********************************************/
	$scope.selectAllFilter = function(type)
	{
			switch(type)
			{
				case 1:
					if($scope.filtro.tipoReto.todos)
					{
						$scope.filtro.tipoReto = {todos:true,compra:false,venta:false,ejecucion:false};
						if (!$scope.$$phase) $scope.$apply();
					}
					break;

				case 2:
					if($scope.filtro.fabricante[0])
					{
						$scope.filtro.fabricante = [];
						$scope.filtro.fabricante[0] = true;
						if (!$scope.$$phase) $scope.$apply();
					}
					break;
			}
	}

	/********************************************
	*	@date: 06-09-2017						*
	*	@author: ngarcia						*
	*											*
	*	Funcion para quitar el seleccionado de	*
	*   "Todos" y si no hay ningun seleccionado	*
	*   se activara el de "Todos" (Fabricantes)	*
	*********************************************/
	$scope.checkFilterFab = function()
	{
		var banFilterFab = false;
		$scope.filtro.fabricante[0] = false;
		$.each($scope.filtro.fabricante,function(index,value){
			if(value)
			{
				banFilterFab = true;
			}
		});

		if(!banFilterFab)
			$scope.filtro.fabricante[0] = true;
	}

  $scope.openFiltroOferta = function()
  {
    var dataModal ={
    	buttonCloseModal: true, //Indica si la modal tendra el boton de cerrar
    	blockModal:false,//Indica si desean que no se cierre la modal al dar ESC, o dar click fuera de la modal (Si es true solo se cerrara con boton cerrar o Aceptar)
    	title: "FILTROS", //Titulo modal (No obligatorio)
    	image: "img/ofertas/icon_filtro_modal.svg", //Imagen modal (No obligatorio)
    	idContent: "filtroOferta", //id del template de la modal
      activeButtonAcept:true,
    	functionAcept: $scope.realizarFiltros, //callback que se ejecutara al dar el boton aceptar (No es obligatorio)
    }

    $modalVM.html(dataModal);
  }

	$scope.realizarFiltros = function()
	{
		$scope.arrayOfertasAuxStatus = [];
		$scope.arrayOfertasAuxFab = [];
		//Inicia Filtrado por status
		if($scope.filtro.estado == 0)
		{
			$scope.arrayOfertasAuxStatus = angular.copy($scope.arrayOfertasOriginal);
		}
		else
		{
			$.each($scope.arrayOfertasOriginal,function(index,value){
				if(value.ofertaDetallistaBean.promociones.st == parseInt($scope.filtro.estado))
				{
					$scope.arrayOfertasAuxStatus.push(value);
				}
			});
		}

		//Inicia Filtrado por fabricante
		$scope.checkFilterFab();
		if($scope.filtro.fabricante[0])
		{
			$scope.arrayOfertasAuxFab = angular.copy($scope.arrayOfertasAuxStatus);
		}
		else
		{
			$.each($scope.arrayOfertasAuxStatus,function(index,value){
				if($scope.filtro.fabricante[value.ofertaDetallistaBean.fabId])
				{
					$scope.arrayOfertasAuxFab.push(value);
				}
			});
		}

		$scope.arrayOfertas = angular.copy($scope.arrayOfertasAuxFab);
		if (!$scope.$$phase) $scope.$apply();

		$modalVM.close(3);
	}

	// Constantes declaradas para los estatus de las ofertas.
	var OFERTA_ACTIVADA = 2;
	var OFERTA_DESACTIVADA = 4;

	/**
	 * Cambia el estatus de la oferta en firebase.
	 * @author esuarez
	 */
	$scope.changeEstatusOferta = function(oferta) {
		//console.log('Change estatus oferta', oferta);
		if (oferta.ofertaDetallistaBean.promociones.st === OFERTA_ACTIVADA) {
			//console.log('Activando oferta...');
			PluginOfertas.enableOffer(oferta.ofertaDetallistaBean.oferdId);
			$.each($scope.arrayOfertasOriginal,function(index,value){
				if(oferta.ofertaDetallistaBean.oferdId == value.ofertaDetallistaBean.oferdId)
				{
					$scope.arrayOfertasOriginal[index].ofertaDetallistaBean.promociones.st = OFERTA_ACTIVADA;
				}
			});
			$scope.messageShow("¡La oferta ha sido activada!", 4000);
			if (oferta.ofertaDetallistaBean.promociones.publicidad != undefined) {
                console.log("oferta activa, se activara publicidad => ", oferta.ofertaDetallistaBean.promociones.publicidad);
			    PluginOfertas.enablePublicity(oferta.ofertaDetallistaBean.promociones.publicidad);
			}

		} else if (oferta.ofertaDetallistaBean.promociones.st === OFERTA_DESACTIVADA) {
			//console.log('Desactivando oferta...');
			PluginOfertas.disableOffer(oferta.ofertaDetallistaBean.promociones.idPromociones);
			$.each($scope.arrayOfertasOriginal,function(index,value){
				if(oferta.ofertaDetallistaBean.promociones.idPromociones == value.ofertaDetallistaBean.promociones.idPromociones)
				{
					$scope.arrayOfertasOriginal[index].ofertaDetallistaBean.promociones.st = OFERTA_DESACTIVADA;
				}
			});
			$scope.messageShow("¡La oferta ha sido desactivada!", 4000);

			if (oferta.ofertaDetallistaBean.promociones.publicidad != undefined) {
			    console.log("oferta inhabilitada, se desactivara publicidad => ", oferta.ofertaDetallistaBean.promociones.publicidad);
            	PluginOfertas.disablePublicity(oferta.ofertaDetallistaBean.promociones.publicidad);
            }
		}

	};

	/**
	 * Abre la modal del detalle de la oferta.
	 * @author esuarez
	 */
	$scope.openModalDetalleOferta = function(oferta) {
		console.log('oferta', oferta);
		$scope.oferta = oferta;
    $scope.imagenDetalle = $scope.dataDirectory + $scope.oferta.ofertaDetallistaBean.ArchivoTPV;
    $.ajax({
     url:$scope.imagenDetalle,
     type:'HEAD',
     async: true,
     error: function()
     {
       $rootScope.downloadImageOfertas($scope.imagenDetalle.substr($scope.imagenDetalle.indexOf('ofertas')));
      // PluginOfertas.descargaImagenes($scope.imagenDetalle.substr($scope.imagenDetalle.indexOf('ofertas')));
       $scope.imagenDetalle = 'images/no_encontrado.svg';
     }
   }).always(function() {
      var dataModal ={
        buttonCloseModal: true,
        blockModal:true,
        title:'Información de oferta',
        imageFull:$scope.imagenDetalle,
      };

      $modalVM.notification(dataModal);
    });
	};

	// Se ejecuta método que obtiene los cupones.
	// getOfertas();
	$scope.getDataDirectory();

	$rootScope.direccion = $location.path();

	$("#accepted-tab").click(function(){
			$("#accepted-tab").addClass("active-offer-tab-color");
			$("#accepted-tab").removeClass("inactive-offer-tab-color");

			$("#accepted_icon").attr("src", "images/offer_icons/accepted_white.svg");

			$("#available-tab").removeClass("active-offer-tab-color");
			$("#available-tab").addClass("inactive-offer-tab-color");

			$("#available_icon").attr("src", "images/offer_icons/available_black.svg");
	});

	$("#available-tab").click(function(){

			$("#available-tab").addClass("active-offer-tab-color");
			$("#available-tab").removeClass("inactive-offer-tab-color");

			$("#accepted_icon").attr("src", "images/offer_icons/accepted_black.svg");

			$("#accepted-tab").removeClass("active-offer-tab-color");
			$("#accepted-tab").addClass("inactive-offer-tab-color");

			$("#available_icon").attr("src", "images/offer_icons/available_white.svg");
	});



	$scope.activo = true;

	$scope.ofertas = [
		{
			producto: 'Coca Cola 355 ml.',
			detalle: '10%',
			reembolso: '$1.50',
			disponibles: '10',
			aplicadas: {
				venta: "1234567890",
				ofertas: "4",
				fecha: "dd/mm/aaaa",
				total: "$6.00"
			}

		},
		{
			producto: 'Coca Cola 355 ml.',
			detalle: '10%',
			reembolso: '$1.50',
			disponibles: '10',
			aplicadas: {
				venta: "1234567890",
				ofertas: "4",
				fecha: "dd/mm/aaaa",
				total: "$6.00"
			}
		},
		{
			producto: 'Coca Cola 355 ml.',
			detalle: '10%',
			reembolso: '$1.50',
			disponibles: '10',
			aplicadas: {
				venta: "1234567890",
				ofertas: "4",
				fecha: "dd/mm/aaaa",
				total: "$6.00"
			}
		},
		{
			producto: 'Coca Cola 355 ml.',
			detalle: '10%',
			reembolso: '$1.50',
			disponibles: '10',
			aplicadas: {
				venta: "1234567890",
				ofertas: "4",
				fecha: "dd/mm/aaaa",
				total: "$6.00"
			}
		},
		{
			producto: 'Coca Cola 355 ml.',
			detalle: '10%',
			reembolso: '$1.50',
			disponibles: '10',
			aplicadas: {
				venta: "1234567890",
				ofertas: "4",
				fecha: "dd/mm/aaaa",
				total: "$6.00"
			}
		},
		{
			producto: 'Coca Cola 355 ml.',
			detalle: '10%',
			reembolso: '$1.50',
			disponibles: '10',
			aplicadas: {
				venta: "1234567890",
				ofertas: "4",
				fecha: "dd/mm/aaaa",
				total: "$6.00"
			}
		},
		{
			producto: 'Coca Cola 355 ml.',
			detalle: '10%',
			reembolso: '$1.50',
			disponibles: '10',
			aplicadas: {
				venta: "1234567890",
				ofertas: "4",
				fecha: "dd/mm/aaaa",
				total: "$6.00"
			}
		},
		{
			producto: 'Coca Cola 355 ml.',
			detalle: '10%',
			reembolso: '$1.50',
			disponibles: '10',
			aplicadas: {
				venta: "1234567890",
				ofertas: "4",
				fecha: "dd/mm/aaaa",
				total: "$6.00"
			}
		},
		{
			producto: 'Coca Cola 355 ml.',
			detalle: '10%',
			reembolso: '$1.50',
			disponibles: '10',
			aplicadas: {
				venta: "1234567890",
				ofertas: "4",
				fecha: "dd/mm/aaaa",
				total: "$6.00"
			}
		},
		{
			producto: 'Coca Cola 355 ml.',
			detalle: '10%',
			reembolso: '$1.50',
			disponibles: '10',
			aplicadas: {
				venta: "1234567890",
				ofertas: "4",
				fecha: "dd/mm/aaaa",
				total: "$6.00"
			}
		},
		{
			producto: 'Coca Cola 355 ml.',
			detalle: '10%',
			reembolso: '$1.50',
			disponibles: '10',
			aplicadas: {
				venta: "1234567890",
				ofertas: "4",
				fecha: "dd/mm/aaaa",
				total: "$6.00"
			}
		},
		{
			producto: 'Coca Cola 355 ml.',
			detalle: '10%',
			reembolso: '$1.50',
			disponibles: '10',
			aplicadas: {
				venta: "1234567890",
				ofertas: "4",
				fecha: "dd/mm/aaaa",
				total: "$6.00"
			}
		}
	];

	$scope.ofertasdisponibles = [
		{
			producto: 'Coca Cola 355 ml.',
			precio: '$10.00',
			detalle: '10%',
			reembolso: '$1.50',
			disponibles: '10',
			descripcion: 'Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam.'
		},
		{
			producto: 'Coca Cola 355 ml.',
			precio: '$10.00',
			detalle: '10%',
			reembolso: '$1.50',
			disponibles: '10',
			descripcion: 'Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam.'
		},
		{
			producto: 'Coca Cola 355 ml.',
			precio: '$10.00',
			detalle: '10%',
			reembolso: '$1.50',
			disponibles: '10',
			descripcion: 'Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam.'
		},
		{
			producto: 'Coca Cola 355 ml.',
			precio: '$10.00',
			detalle: '10%',
			reembolso: '$1.50',
			disponibles: '10',
			descripcion: 'Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam.'
		},
		{
			producto: 'Coca Cola 355 ml.',
			precio: '$10.00',
			detalle: '10%',
			reembolso: '$1.50',
			disponibles: '10',
			descripcion: 'Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam.'
		},
		{
			producto: 'Coca Cola 355 ml.',
			precio: '$10.00',
			detalle: '10%',
			reembolso: '$1.50',
			disponibles: '10',
			descripcion: 'Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam.'
		},
	];

	$scope.selec = [];

	$scope.selecDispo = function(nombre, precio, detalle, disponibles, descripcion) {

		$scope.nombre = nombre;
		$scope.precio = precio;
		$scope.detalle = detalle;
		$scope.disponibles = disponibles;
		$scope.descripcion = descripcion;

		$('#modalOfertas').modal('show');
	};

	$scope.closeModalOfertas = function() {
		$('#modalOfertas').modal('hide');
	};

	$scope.tablaDetalles = function(index) {
		if ( $("#tabla"+index).is( ":hidden" ) ) {
			$( "#tabla"+index ).show( 500 );
		} else {
			$("#tabla"+index).hide( 500 );
		}
	};


	$scope.createCouponsUsed = function (imgArray, tituloArray, promoArray, vigenciaArray) {
		var generalContainer =  document.getElementById('cuponera_table_container');

		for(var i = 0; i < imgArray.length; i++){

			var contenedorCoupon = document.createElement("div");
			contenedorCoupon.setAttribute("class","contenedor_cupon");

			var contCupone = document.createElement("div");
			contCupone.setAttribute("class","cont_cupone");

			var container =  document.createElement("div");
			container.setAttribute("class","container data_coupon_container");

			var rowCoupone = document.createElement("div");
			rowCoupone.setAttribute("class","row");

			var colxs12Coupone = document.createElement("div");
			colxs12Coupone.setAttribute("class","col-xs-12");

			/*dato dinamico*/
			var imgCoupone = document.createElement("img");
			imgCoupone.setAttribute("class","img-responsive center-block");
			imgCoupone.setAttribute("src","img/"+imgArray[i]);

			/*dato dinamico*/
			var tituloCoupone = document.createElement("h3");
			tituloCoupone.setAttribute("class","titulo1");
			tituloCoupone.innerHTML = tituloArray[i];

			/*dato dinamico*/
			var promocionCoupone = document.createElement("p");
			promocionCoupone.setAttribute("class","promocion");
			promocionCoupone.innerHTML = promoArray[i];
			/*dato dinamico*/
			var vigenciaCoupone = document.createElement("p");
			vigenciaCoupone.setAttribute("class","vigencia");
			vigenciaCoupone.innerHTML = vigenciaArray[i];

			colxs12Coupone.appendChild(imgCoupone);
			colxs12Coupone.appendChild(tituloCoupone);
			colxs12Coupone.appendChild(promocionCoupone);
			colxs12Coupone.appendChild(vigenciaCoupone);
			rowCoupone.appendChild(colxs12Coupone);
			container.appendChild(rowCoupone);
			contCupone.appendChild(container);

			var footerCoupon = document.createElement("div");
			footerCoupon.setAttribute("class","footer_coupon");

			var containerCoupon =  document.createElement("div");
			containerCoupon.setAttribute("class","container");

			var rowFooterCoupone = document.createElement("div");
			rowFooterCoupone.setAttribute("class","row");

			var button1  = document.createElement("div");
			button1.setAttribute("class","cos-xs-6");

			var button2  = document.createElement("div");
			button2.setAttribute("class","cos-xs-6");

			var p1  = document.createElement("p");
			p1.setAttribute("class","iconos_txt");

			var p2  = document.createElement("p");
			p2.setAttribute("class","iconos_txt");

			p1.innerHTML = "F";
			p2.innerHTML = "G";

			button1.appendChild(p1);
			button2.appendChild(p2);

			rowFooterCoupone.appendChild(button1);
			rowFooterCoupone.appendChild(button2);
			containerCoupon.appendChild(rowCoupone);
			footerCoupon.appendChild(containerCoupon);

			contenedorCoupon.appendChild(contCupone);
			contenedorCoupon.appendChild(footerCoupon);
			var brTag = document.createElement("br");
			generalContainer.appendChild(contenedorCoupon);
			generalContainer.appendChild(brTag);
		}

		/*Agregar este item al terminal de insertar todos*/

		var espaciofinal = document.createElement("div");
		espaciofinal.setAttribute("class","spacio");
		generalContainer.appendChild(espaciofinal);
		/*+falta el footer*/
	};


  	function  createCouponsToUse(viewCouponsToUseResult){
		var generalContainer =  document.getElementById('cuponera_table_container_dos');

		for(var j = 0; j < viewCouponsToUseResult.length; j++) {

			var contenedorCoupon = document.createElement("div");
			contenedorCoupon.setAttribute("class", "contenedor_cupon");

			var contCupone = document.createElement("div");
			contCupone.setAttribute("class", "cont_cupone");

			var container = document.createElement("div");
			container.setAttribute("class", "container ");

			var rowCoupone = document.createElement("div");
			rowCoupone.setAttribute("class", "row");

			var colxs12Coupone = document.createElement("div");
			colxs12Coupone.setAttribute("class", "col-xs-12");

			var containerIn = document.createElement("div");
			containerIn.setAttribute("class", "container ");

			var rowCouponeIn = document.createElement("div");
			rowCouponeIn.setAttribute("class", "row");

			var colsXs4 = document.createElement("div");
			colsXs4.setAttribute("class", "col-xs-4");

			var imgfabricante = document.createElement("img");
			imgfabricante.setAttribute("class", "img-responsive center-block");
			imgfabricante.setAttribute("src", "img/"+viewCouponsToUseResult[j].imgFabricante/*pepsi_disponible.png"*/);

			var colsXs8 = document.createElement("div");
			colsXs8.setAttribute("class", "col-xs-8");

			var titleCoupon = document.createElement("h3");
			titleCoupon.setAttribute("class", "titulo1");
			titleCoupon.innerHTML = viewCouponsToUseResult[j].titleCoupon;

			var promoCoupon = document.createElement("p");
			promoCoupon.setAttribute("class", "promocion");
			promoCoupon.innerHTML = viewCouponsToUseResult[j].promoCoupon;

			var vigenciaCoupon = document.createElement("p");
			vigenciaCoupon.setAttribute("class", "vigencia");
			vigenciaCoupon.innerHTML = viewCouponsToUseResult[j].vigencia;

			var hrCoupon = document.createElement("hr");
			hrCoupon.setAttribute("class", "line");

			var rowBarCode = document.createElement("div");
			rowBarCode.setAttribute("class", "row");

			var colsXs6 = document.createElement("div");
			colsXs6.setAttribute("class", "col-xs-6");

			var imgCodigo = document.createElement("img");
			imgCodigo.setAttribute("id",viewCouponsToUseResult[j].id);
			imgCodigo.setAttribute("data-codigo", viewCouponsToUseResult[j].numeroCodigo);
			imgCodigo.setAttribute("class", "img-responsive codigo-barras");
			//imgCodigo.setAttribute("src", "img/"+viewCouponsToUseResult[j].imgCodigo/*codigo.png"*/);

			var numeroCodigo = document.createElement("p");
			numeroCodigo.setAttribute("style", "font-weight: bold; color: #000; text-align: center; margin: 0 0 0 0;");
			numeroCodigo.innerHTML = viewCouponsToUseResult[j].numeroCodigo;

			var colsXs6PC = document.createElement("div");
			colsXs6PC.setAttribute("class", "col-xs-6");

			var promoCode = document.createElement("p");
			promoCode.setAttribute("style", "font-weight: bold; color: #727273; text-align: center; font-size: 22px;");
			promoCode.innerHTML = "Código ";
			var spanCode = document.createElement("span");
			spanCode.setAttribute("class", "promo_code2");
			spanCode.innerHTML = viewCouponsToUseResult[j].promoCode;

			promoCode.appendChild(spanCode);


			var divLine = document.createElement("hr");
			divLine.setAttribute("class", "line");


			colsXs6.appendChild(imgCodigo);
			//colsXs6.appendChild(numeroCodigo);
			colsXs6PC.appendChild(promoCode);

			rowBarCode.appendChild(colsXs6);
			rowBarCode.appendChild(colsXs6PC);

			colsXs8.appendChild(titleCoupon);
			colsXs8.appendChild(promoCoupon);
			colsXs8.appendChild(vigenciaCoupon);

			colsXs4.appendChild(imgfabricante);
			rowCouponeIn.appendChild(colsXs4);
			rowCouponeIn.appendChild(colsXs8);
			containerIn.appendChild(rowCouponeIn);
			colxs12Coupone.appendChild(containerIn);
			colxs12Coupone.appendChild(divLine);
			colxs12Coupone.appendChild(rowBarCode);

			rowCoupone.appendChild(colxs12Coupone);
			container.appendChild(rowCoupone);
			contCupone.appendChild(container);
			contenedorCoupon.appendChild(contCupone);

			var footerDiv = document.createElement("div");
			footerDiv.setAttribute("class", "footer_cupon");

			var footerContainer = document.createElement("div");
			footerContainer.setAttribute("class", "container");

			var footerRow = document.createElement("div");
			footerRow.setAttribute("class", "row");


			var colsXsFooterUtilizar = document.createElement("div");
			colsXsFooterUtilizar.setAttribute("class", "col-xs-6");

			var colsXsFooterDetalle = document.createElement("div");
			colsXsFooterDetalle.setAttribute("class", "col-xs-6");


			var aFooterUtilizar = document.createElement("a");
			aFooterUtilizar.setAttribute("href", "");

			var aFooterDetalle = document.createElement("a");
		//	aFooterDetalle.setAttribute("href", "");

			var buttonFooterUtilizar = document.createElement("button");
			buttonFooterUtilizar.setAttribute("style", "background: #ff6b0b; border: #ff6b0b;");
			buttonFooterUtilizar.setAttribute("type", "button");
			buttonFooterUtilizar.setAttribute("class", "btn btn_cup btn-primary");
			buttonFooterUtilizar.innerHTML = "Utilizar";

			var buttonFooterDetalle = document.createElement("button");
			buttonFooterDetalle.setAttribute("type", "button");
			buttonFooterDetalle.setAttribute("class", "btn btn_cup btn-primary");
			var values = JSON.stringify(viewCouponsToUseResult[j])
			buttonFooterDetalle.setAttribute("onclick","showDetail("+values+");");
			buttonFooterDetalle.innerHTML = "Ver detalle";

			aFooterUtilizar.appendChild(buttonFooterUtilizar);
			colsXsFooterUtilizar.appendChild(aFooterUtilizar);

			aFooterDetalle.appendChild(buttonFooterDetalle);
			colsXsFooterDetalle.appendChild(aFooterDetalle);

			footerRow.appendChild(colsXsFooterUtilizar);
			footerRow.appendChild(colsXsFooterDetalle);

			footerContainer.appendChild(footerRow);
			footerDiv.appendChild(footerContainer);

			contenedorCoupon.appendChild(footerDiv);
			generalContainer.appendChild(contenedorCoupon);
			generalContainer.appendChild(document.createElement("br"));
		}
		var espaciofinal = document.createElement("div");
		espaciofinal.setAttribute("class","spacio");
		generalContainer.appendChild(espaciofinal);

		$(".codigo-barras").each(function(){
			var codigo=$(this).data("codigo");
			$(this).JsBarcode(codigo);
		});
	}


});
