app.controller('cuponesController', function($scope, $location, $rootScope){
	var monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
		"Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
	];
	/**
	 * Habilita la rotación únicamente en dispositivos ios.
	 * Return true para habilitar o Return false para deshabilitar.
	 */
	window.shouldRotateToOrientation = function(degrees) {
 		return true;
	}
	//Hide Sidebar
	$(".sidebar-right").removeClass("sidebar-open");

	$scope.ofertasReady  = function (){


		cordova.plugins.diagnostic.isLocationEnabled(successCallback, errorCallback);
					function successCallback(res){
					  console.log("Location is " + (res ? "Enabled" : "not Enabled"));
						if(res == "Enabled"){
							$scope.messageShow("<strong>¡Verifique tenga ensendido el GPS de su dispositivo!</strong>",'3000');
						}
					  !res ? cordova.plugins.diagnostic.switchToLocationSettings() : '';
					}
					function errorCallback(err){
					  console.log("Error: "+JSON.stringify(err));
					}



		$('#cuponera_table_container_dos').empty();
		$('#cuponera_table_container_misCupones').empty();
		$('#cuponera_table_container_topCupones').empty();
		$('#cuponera_table_container_nearCupones').empty();
		$('#cuponera_table_container').empty();
		if ($('#misOfertas').css('display') != 'none') {
			$("#menu_contenido_id").css("display","block");

		}else{
			$("#menu_contenido_id").css("display","none");

		}
		$("#topOfertas").css("margin","0");
		$("#nearOfertas").css("margin","0");
		getCouponsObject();
		// couchBaseVM.getCouchCupones(
		// 	function(cupones){
		// 		var viewCouponsToUseResult = [];
		// 		var viewCouponsUseResult = [];
		// 		var viewCouponsTopResult = [];
		// 		var viewCouponsRedemResult = [];
		// 		console.log("",cupones);
		// 		cupones=JSON.parse(cupones);
		// 		sortByLocation(cupones);
		// 		for(var i=0;i<cupones.length;i++){
		// 				var dateFormatted = new Date(cupones[i].fechaFin);
		// 				var dateString = "Vigencia "+dateFormatted.getUTCDate()+" de "+monthNames[dateFormatted.getMonth()]+ " del "+dateFormatted.getFullYear();
		//
		// 				coupon={};
		// 			coupon.imgFabricante ="file:///sdcard/virtualmarket/"+ cupones[i].rsc[0].path;
		// 			coupon.imgPromocion ="file:///sdcard/virtualmarket/"+ cupones[i].rsc[1].path;
		// 			coupon.promoCode = cupones[i].codigo;
		// 			coupon.numeroCodigo = cupones[i].codigo;
		// 			coupon.imgCodigo = "codigo.png";//TODO
		// 			coupon.vigencia = dateString;
		// 			coupon.titleCoupon = cupones[i].titulo;//TODO
		// 			coupon.promoCoupon = cupones[i].descripcion;
		// 			coupon.id=cupones[i].id;
		// 			coupon.agregada = cupones[i].agregada;
		// 			coupon.redimida = cupones[i].redimida;
		// 			coupon.instrucciones = cupones[i].instrucciones;
		// 			coupon.ubicaciones = cupones[i].ubicaciones;
		// 			coupon.condiciones = cupones[i].condiciones;
 	// 				coupon.redimidasContador = cupones[i].redimidasContador;
		// 			coupon.limite = cupones[i].limite;
		//
 	// 				if (!coupon.redimida && ! coupon.agregada) {
		// 				viewCouponsTopResult.push(coupon);
		// 			}
		//
		// 			if (coupon.agregada) {
		// 				if ( coupon.redimida) {
		// 					viewCouponsRedemResult.push(coupon);
		// 				}else{
		// 					viewCouponsUseResult.push(coupon);
		// 				}
		// 			}else{
		// 				if (coupon.redimida) {
		// 					viewCouponsRedemResult.push(coupon);
		// 				}else{
		// 					viewCouponsToUseResult.push(coupon);
		// 				}
		// 			}
		// 		}
		// 		/*type 0 = no utilizadas 1 = utilizadas */
		// 		createCouponsToUse(viewCouponsToUseResult,'cuponera_table_container_dos',1);
		// 		createCouponsToUse(viewCouponsUseResult,'cuponera_table_container_misCupones',1);
		// 		createCouponsToUse(viewCouponsTopResult,'cuponera_table_container_topCupones',0);
		// 		createCouponsUsed(viewCouponsRedemResult);
		//
		// 	},
		// 	null
		// );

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

		//var viewCouponsToUseResult = [];


	}

	function updateRedem(documet){
		var redem = document.redimida;
	}


	document.addEventListener("deviceready", $scope.ofertasReady, false);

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


 		function createCouponsUsed(viewCouponsRedem) {

			var generalContainer =  document.getElementById('cuponera_table_container');

			for(var i = 0; i < viewCouponsRedem.length; i++){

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
				imgCoupone.setAttribute("class","img-responsive center-block img-gris im_det");
				//imgCoupone.setAttribute("id","imagen_det");
				imgCoupone.setAttribute("src",viewCouponsRedem[i].imgPromocion);

				var imgUtilizadas = document.createElement("img");
				imgUtilizadas.setAttribute("class","img-utilizada");
				imgUtilizadas.setAttribute("src","img/utilizada.png");

				/*dato dinamico*/
				var tituloCoupone = document.createElement("h3");
				tituloCoupone.setAttribute("class","titulo1");
				tituloCoupone.innerHTML =  viewCouponsRedem[i].titleCoupon;

				/*dato dinamico*/
				var promocionCoupone = document.createElement("p");
				promocionCoupone.setAttribute("class","promocion");
				promocionCoupone.innerHTML = viewCouponsRedem[i].promoCoupon;
				/*dato dinamico*/
				var vigenciaCoupone = document.createElement("p");
				vigenciaCoupone.setAttribute("class","vigencia");
				vigenciaCoupone.innerHTML = viewCouponsRedem[i].vigencia;


				var separador = document.createElement("hr");
				separador.setAttribute("class","line");

				var rowButton = document.createElement("div");
				rowButton.setAttribute("class","");
				rowButton.setAttribute("id","rowBtnDetail");

				var x6Button = document.createElement("div");
				x6Button.setAttribute("class","col-xs-8");
				var values = JSON.stringify(viewCouponsRedem[i]);
				var buttonDetalle = document.createElement("button");
				buttonDetalle.setAttribute("style","background: gray");
				buttonDetalle.setAttribute("type","button");
				buttonDetalle.setAttribute("class","btn btn_cup btn-primary btn_cup_utilizada");
				buttonDetalle.setAttribute("onclick","showDetail("+values+");");
				buttonDetalle.innerHTML = "Ver detalle";

				colxs12Coupone.appendChild(imgUtilizadas);
				colxs12Coupone.appendChild(imgCoupone);
				colxs12Coupone.appendChild(tituloCoupone);
				colxs12Coupone.appendChild(promocionCoupone);
				colxs12Coupone.appendChild(vigenciaCoupone);
				colxs12Coupone.appendChild(separador);
				rowButton.appendChild(buttonDetalle);
				//colxs12Coupone.appendChild(rowButton);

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

  	function  createCouponsToUse(viewCouponsToUseResult, containerid, typeId){
			if (containerid == cuponera_table_container_topCupones) {
				viewCouponsToUseResult.sort(
					function(ass, bss) {
					return parseFloat(ass.redimidasContador) - parseFloat(bss.redimidasContador);
				})
			}

			var generalContainer =  document.getElementById(containerid);

		for(var j = 0; j < viewCouponsToUseResult.length; j++) {

				var contenedorCoupon = document.createElement("div");
				contenedorCoupon.setAttribute("class", "contenedor_cupon");

				var contCupone = document.createElement("div");
				contCupone.setAttribute("class", "cont_cupone");

				var container = document.createElement("div");
				container.setAttribute("class", "container ");

				var rowCoupone = document.createElement("div");
				rowCoupone.setAttribute("class", "");

				var colxs12Coupone = document.createElement("div");
				colxs12Coupone.setAttribute("class", "col-xs-12");

				var containerIn = document.createElement("div");
				containerIn.setAttribute("class", "container ");

				var rowCouponeIn = document.createElement("div");
				rowCouponeIn.setAttribute("class", "");

				var colsXs4 = document.createElement("div");
				if (typeId == 0 ) {
								colsXs4.setAttribute("class", "col-xs-13");
				}else{
								colsXs4.setAttribute("class", "col-xs-4");
				}

				var imgfabricante = document.createElement("img");
				imgfabricante.setAttribute("class", "img-responsive center-block");

				if (typeId == 0 ) {
					imgfabricante.setAttribute("src", viewCouponsToUseResult[j].imgPromocion/*pepsi_disponible.png"*/);
				}else{
					imgfabricante.setAttribute("src", viewCouponsToUseResult[j].imgFabricante/*pepsi_disponible.png"*/);
				}
				var colsXs8 = document.createElement("div");

				if (typeId == 0 ) {
					if (containerid == "cuponera_table_container_nearCupones") {
						colsXs8.setAttribute("class", "col-xs-9");
						colsXs8.setAttribute("style", "padding:0;");
					}else{
						colsXs8.setAttribute("class", "col-xs-13");
					}
				}else{
					colsXs8.setAttribute("class", "col-xs-8");
				}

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
				rowBarCode.setAttribute("class", "row ");

				var colsXs6 = document.createElement("div");
				colsXs6.setAttribute("class", "col-xs-6");

				var imgCodigo = document.createElement("img");
				imgCodigo.setAttribute("id",viewCouponsToUseResult[j].id);
				imgCodigo.setAttribute("data-codigo", viewCouponsToUseResult[j].numeroCodigo);
				imgCodigo.setAttribute("class", "img-responsive codigo-barras");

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


				rowBarCode.appendChild(colsXs6);
				rowBarCode.appendChild(colsXs6PC);

				colsXs8.appendChild(titleCoupon);
				colsXs8.appendChild(promoCoupon);
				colsXs8.appendChild(vigenciaCoupon);

				colsXs4.appendChild(imgfabricante);
				rowCouponeIn.appendChild(colsXs4);
				rowCouponeIn.appendChild(colsXs8);
				if (containerid == "cuponera_table_container_nearCupones") {
					var colsx3 = document.createElement("div");
					colsx3.setAttribute("class","col-xs-3 showMapButton");
					colsx3.setAttribute("style","padding:0;");
					var pDistance = document.createElement("p");
					var bDistance = document.createElement("b");
							pDistance.setAttribute("style","color: #337ab7;")
							pDistance.innerHTML = viewCouponsToUseResult[j].distancia;
							bDistance.appendChild(pDistance);
					pDistance.setAttribute("id","distanceTxt");
					var buttonMap = document.createElement("button");
							buttonMap.innerHTML = "Ver Mapa";
							buttonMap.setAttribute("class","botonMapa btn  btn-xs");
							buttonMap.setAttribute("data-tienda",JSON.stringify(viewCouponsToUseResult[j]));

							colsx3.appendChild(pDistance);
							colsx3.appendChild(buttonMap);
					rowCouponeIn.appendChild(colsx3);
				}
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
				footerRow.setAttribute("class", "row row-centered");


				var colsXsFooterUtilizar = document.createElement("div");
				if (typeId == 0 ) {
					colsXsFooterUtilizar.setAttribute("class", "col-xs-6");
				}
				else{
					colsXsFooterUtilizar.setAttribute("class", "col-xs-8  col-centered");
				}

				var colsXsFooterDetalle = document.createElement("div");
				colsXsFooterDetalle.setAttribute("class", "col-xs-6");

				var aFooterDetalle = document.createElement("a");
 				var values = JSON.stringify(viewCouponsToUseResult[j]);
				console.log("aaagregada",viewCouponsToUseResult[j]);
				console.log("aaagregada",viewCouponsToUseResult[j].agregada);
					var buttonFooterUtilizar = document.createElement("button");
				if (!viewCouponsToUseResult[j].agregada ) {
							buttonFooterUtilizar.setAttribute("style", "background: #ff6b0b; border: #ff6b0b;");
							buttonFooterUtilizar.setAttribute("type", "button");
							buttonFooterUtilizar.setAttribute("class", "btn btn_cup btn-primary collapsed");
							buttonFooterUtilizar.innerHTML = "Adquirir cupón";
							buttonFooterUtilizar.setAttribute("onclick", "addCoupon("+values+");");
						}else{
							buttonFooterUtilizar.setAttribute("style", "background: #ff6b0b; border: #ff6b0b;");
							buttonFooterUtilizar.setAttribute("type", "button");
							buttonFooterUtilizar.setAttribute("class", "btn btn_cup btn-primary collapsed");
							buttonFooterUtilizar.setAttribute("id", "redeemCoupon"+j);
 							buttonFooterUtilizar.setAttribute("data-target", "#collapseRedemDetail"+j);
							buttonFooterUtilizar.innerHTML = "Usar Ahora";
							buttonFooterUtilizar.setAttribute("onclick", "showAlert("+JSON.stringify(viewCouponsToUseResult[j])+");");
						}

				var buttonFooterDetalle = document.createElement("button");
				buttonFooterDetalle.setAttribute("type", "button");
				buttonFooterDetalle.setAttribute("class", "btn btn_cup btn-primary");
				buttonFooterDetalle.setAttribute("onclick","showDetail("+values+");");
				buttonFooterDetalle.innerHTML = "Más información";

				var divCollapse = document.createElement("div");
				divCollapse.setAttribute("class","collapse");
				divCollapse.setAttribute("id","collapseRedemDetail"+j);

				var divCardBlock = document.createElement("div");
				divCardBlock.setAttribute("class","card card-block");
				var imgBC = document.createElement("div");
				imgBC.setAttribute("id","codigoBarrasRedem"+j);

				if (containerid == 'cuponera_table_container_misCupones') {
					divCardBlock.appendChild(imgBC);
					divCollapse.appendChild(divCardBlock);
				}

	 			colsXsFooterUtilizar.appendChild(buttonFooterUtilizar);
				if (containerid == 'cuponera_table_container_misCupones') {
					colsXsFooterUtilizar.appendChild(divCollapse);
				}

				aFooterDetalle.appendChild(buttonFooterDetalle);
				if (typeId == 0 ) {
					colsXsFooterDetalle.appendChild(aFooterDetalle);
				}

				footerRow.appendChild(colsXsFooterUtilizar);
				if (typeId == 0 ) {
					footerRow.appendChild(colsXsFooterDetalle);
				}

				footerContainer.appendChild(footerRow);
				contenedorCoupon.appendChild(footerContainer);
				contenedorCoupon.appendChild(footerDiv);
				generalContainer.appendChild(contenedorCoupon);

				generalContainer.appendChild(document.createElement("br"));
				if (containerid == 'cuponera_table_container_misCupones') {

					console.log("codigfo",viewCouponsToUseResult[j].numeroCodigo);
				$('#codigoBarrasRedem'+j).append('<img width="65%" class="img-responsive center-block codigo-barras" src="" alt="">');
				$("#codigoBarrasRedem"+j+" img").JsBarcode(viewCouponsToUseResult[j].numeroCodigo);

			}

		}


			$('.collapsed').click(function(){
				var aux=$(this).data("target");
				$("#aceptRedem").data("target",aux);
			});

			if (viewCouponsToUseResult.length < 1) {
				var center = document.createElement("center");
				var x4 = document.createElement("h4");
				x4.setAttribute("style","padding-top:50%");
				x4.innerHTML = "NO HAY CUPONES QUE MOSTRAR";
				center.appendChild(x4);
				generalContainer.appendChild(center);
			}

			var espaciofinal = document.createElement("div");
			espaciofinal.setAttribute("class","spacio");
			generalContainer.appendChild(espaciofinal);

			$(".codigo-barras").each(function(){
				var codigo=$(this).data("codigo");
				$(this).JsBarcode(codigo);
			});

			$(".botonMapa").click(function(){
				var tienda=$(this).data("tienda");
				console.log("datos ",tienda);
				mostrarMapaCupones(tienda);
			});
			$('#modalLoading').modal('hide');
	}
	$(".tituloOfertas").click(function(){
		var mostrar=$(this).data("mostrar");
		$(".contenidoCoupons").hide();
		$("#ofertasDetalle").hide();
		$("#"+mostrar).show();
		$("#topOfertas").hide();
		$(".tituloOfertas").removeClass("activa");
		$(this).addClass("activa");
	});


	$("#misCuponesIcon").click(function(){
		var mostrar=$(this).data("mostrar");
		$(".contenidoCoupons").hide();
		$("#ofertasDetalle").hide();
		$("#misOfertas").show();
		$(".tituloOfertas").removeClass("activa");
		$("#misOfertas").addClass("activa");
		$("#topOfertas").hide();
		$("#topOfertas").removeClass("activa");
		$("#myActive").removeClass("iconos_txt_select");
		$("#myActive").addClass("iconos_txt");
		$("#menu_contenido_id").css("display","block");
		$("#reloadAux").trigger('click');

	});

	$("#backButton").click(function(){
		var mostrar=$(this).data("mostrar");
		$(".contenidoCoupons").hide();
		$("#ofertasDetalle").hide();
		$("#misOfertas").show();
		$(".tituloOfertas").removeClass("activa");
		$("#misOfertas").addClass("activa");
		$("#topOfertas").hide();
		$("#topOfertas").removeClass("activa");
		$("#myActive").removeClass("iconos_txt_select");
		$("#myActive").addClass("iconos_txt");
		$("#menu_contenido_id").css("display","block");
	});

	$("#ofertasDisponiblesTab").click(function(){
		var mostrar=$(this).data("mostrar");
		$(".contenidoCoupons").hide();
		$("#ofertasDetalle").hide();
		$("#misOfertas").show();
		$(".tituloOfertas").removeClass("activa");
		$("#misOfertas").addClass("activa");
		$("#topOfertas").hide();
		$("#topOfertas").removeClass("activa");
		$("#myActive").removeClass("iconos_txt_select");
		$("#myActive").addClass("iconos_txt");
		$("#menu_contenido_id").css("display","block");
	});


	$("#topCuponesIcon").click(function(){
		var mostrar=$(this).data("mostrar");
		$(".contenidoCoupons").hide();
		$("#ofertasDetalle").hide();
		$("#topOfertas").show();
		$(".tituloOfertas").removeClass("activa");
		$("#misOfertas").hide();
		$("#topActive").removeClass("iconos_txt_select");
		$("#topActive").addClass("iconos_txt");

		$("#menu_contenido_id").css("display","none");
		$("#topOfertas").css("margin","0");
	});



		$("#nearCuponesIcon").click(function(){
			var mostrar=$(this).data("mostrar");
			$(".contenidoCoupons").hide();
			$("#ofertasDetalle").hide();
			$("#nearOfertas").show();
			$("#topOfertas").hide();
			$(".tituloOfertas").removeClass("activa");
			$("#misOfertas").hide();
			$("#nearActive").removeClass("iconos_txt_select");
			$("#nearActive").addClass("iconos_txt");

			$("#menu_contenido_id").css("display","none");
			$("#nearOfertas").css("margin","0");
		});

		$("#redeemCoupon").click(function(){
			var mostrar=$(this).data("mostrar");
			$(".contenidoCoupons").hide();
			$("#ofertasDetalle").hide();
			$("#nearOfertas").hide();
			$("#topOfertas").hide();
			$(".tituloOfertas").removeClass("activa");
			$("#misOfertas").hide();

			$("#redemCouponDetail").show();
			$("#redemCouponDetail").removeClass("iconos_txt_select");
			$("#redemCouponDetail").addClass("iconos_txt");

			$("#menu_contenido_id").css("display","none");
			$("#nearOfertas").css("margin","0");

			$("#backButton").css("margin","0");

		});

		$('.tituloOfertas').click(function(){
			$(".collapse").hide();
		});

		$('.footerButton').click(function(){
			$(".collapse").hide();
		});


 	function getLocation (callback,address,objectDocument){
		var locations = [];
		console.log("adress 1",address);
		console.log("adress 2",objectDocument);
		var total = 0;
		for (var i = 0; i < address.length; i++) {
				address[i] = address[i] || '';
				console.log("adress 3",address[i]);
			 geocoder = new google.maps.Geocoder();
			 console.log("geocoder", geocoder);
			 if (geocoder) {
					 geocoder.geocode({
							 'address': address[i]
					 }, function (results, status) {
						 total = total+1;
							 if (status == google.maps.GeocoderStatus.OK) {
								 locations.push(results[0]);
							 }
							 if (i == total ) {
								 console.log("locatioss in", locations);
								 console.log("locatioss in", objectDocument);
								 callback(locations,objectDocument);
								 $('#modalLoading').modal('hide');
							 }

					 });
			 }
	 }


	}

	function showResult(result, objectDocument) {
		console.log("lon", objectDocument);
		console.log("lon", result);
		ordenaByLL(result,objectDocument);
	}



	function sortByLocation(documentsArray){
		var adressArray = [];
		for (var i = 0; i < documentsArray.length; i++) {
			adressArray.push(documentsArray[i].ubicaciones[0].direccion);
		}
		getLocation(showResult,adressArray, documentsArray);

	}

	function ordenaByLL(locations, documentsArray){
		console.log("orderbylllasa",locations);
		console.log("orderbylll,",documentsArray);
		var latArray = [];
		var objectToSort ={};
		var myLat;
		var myLng;
		console.log("orderbylll antes del nav");

		navigator.geolocation.getCurrentPosition(function(data){

			myLat = data.coords.latitude;
			myLng = data.coords.longitude;
			console.log("object asdsa");

			for (var  i = 0; i < locations.length; i++){
				console.log("object to sort");
				objectToSort.a = documentsArray[i];
				var lat = locations[i].geometry.location.lat();
				var lng  = locations[i].geometry.location.lng();
				objectToSort.b  = getDistanceFromLatLonInKm(myLat,myLng,lat,lng);
				objectToSort.lat = lat;
				objectToSort.lng = lng;
				latArray.push(objectToSort);
				objectToSort = {};

			}
			console.log("endfor");
				console.log(latArray.sort(function(ass, bss) {
					return parseFloat(ass.b) - parseFloat(bss.b);
				}));

			console.log(latArray);
			var couponsArray = [];
			for (var i = 0; i < latArray.length; i++) {
				if (!latArray[i].a.redimida) {
					if (!latArray[i].a.agregada) {

							var dateFormatted =  new Date(latArray[i].a.fechaFin);
							var dateString = "Vigencia "+dateFormatted.getUTCDate()+" de "+monthNames[dateFormatted.getMonth()]+ " del "+dateFormatted.getFullYear();
							console.log("vigencia 1",latArray[i].a.fechaFin);
							console.log("vigencia 1",monthNames[dateFormatted.getMonth()]);
							coupon={};
							coupon.imgFabricante = latArray[i].a.rsc[0].url;
							coupon.imgPromocion = latArray[i].a.rsc[1].url;
							coupon.promoCode = latArray[i].a.codigo;
							coupon.numeroCodigo = latArray[i].a.codigo;
							coupon.vigencia = dateString;
							coupon.titleCoupon = latArray[i].a.titulo;//TODO
							coupon.promoCoupon = latArray[i].a.descripcion;
							coupon.id = latArray[i].a.id;
							coupon.agregada = latArray[i].a.agregada;
							coupon.instrucciones = latArray[i].a.instrucciones;
							coupon.lat = latArray[i].lat;
							coupon.lng = latArray[i].lng;
							coupon.ubicaciones = latArray[i].a.ubicaciones;
							coupon.condiciones = latArray[i].a.condiciones;
							coupon.redimida = latArray[i].a.redimida;
							coupon.redimidasContador = latArray[i].a.redimidasContador;
							coupon.limite = latArray[i].a.limite;


							var distancia;
							if (latArray[i].b.toFixed(3) > 1) {
									distancia = latArray[i].b.toFixed(3)+"km";
							}else{
								distancia = latArray[i].b.toFixed(3);
								distancia = distancia.split(".")[1];
								distancia = distancia+"m"
							}
							coupon.distancia = distancia;
							 console.log("coupone compuesto", coupon);
							couponsArray.push(coupon);
					}
				}
			}
					console.log("el ultimo latarray",couponsArray);
			createCouponsToUse(couponsArray,"cuponera_table_container_nearCupones",0);
		});
	}


	function getDistanceFromLatLonInKm(lat1,lon1,lat2,lon2) {
		console.log("distance km");
	  var R = 6371; // Radius of the earth in km
	  var dLat = deg2rad(lat2-lat1);  // deg2rad below
	  var dLon = deg2rad(lon2-lon1);
	  var a =
	    Math.sin(dLat/2) * Math.sin(dLat/2) +
	    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
	    Math.sin(dLon/2) * Math.sin(dLon/2)
	    ;
	  var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
	  var d = R * c; // Distance in km
	  return d;
	}

	function deg2rad(deg) {
	  return deg * (Math.PI/180);
	}


var executions = 0 ;

	function getCouponsObject(){
		console.log("objectCupons into");

		var objectCupons = [];
		var keycupons = [];
	  getRefTiendas("cupones").once("value",function(snapshot){

	  	if(typeof snapshot.val()=="undefined"||snapshot.val()==null){
	  		setTimeout(function(){
	  			$('#modalLoading').modal('hide');
	  			createCouponsToUse([],'cuponera_table_container_dos',1);
				createCouponsToUse([],'cuponera_table_container_misCupones',1);
				createCouponsToUse([],'cuponera_table_container_topCupones',0);
			},3000);
	  		return;
	  	}

	    var value=snapshot.val()
	    var keys = Object.keys(value);
	    console.log("keys", keys);

			for (var i = 0; i < keys.length; i++) {
				console.log("cupones nuedvo ",value[keys[i]]);
				if (inTime(value[keys[i]].fechaInicio,value[keys[i]].fechaFin)) {
											objectCupons.push(value[keys[i]]);
											keycupons.push(keys[i]);
			            }
 			}

				createCupons(objectCupons, keycupons);

	      // for(var i = 0; i < keys.length; i++){
	      //     var cupon=value[keys[i]].campaniaId;
	      //     console.log("cupon campaniaId!",cupon);
	      //     getRefCampañas(cupon+"/coupons").once("value",function(snapshot){
				// 			var coupons=snapshot.val();
				// 			var keys2=Object.keys(coupons);
				// 			for(var j = 0;j < keys.length; j++){
				// 				var coupon=coupons[keys2[j]];
				// 				console.log("cupon !",coupon);
				//
				// 				if(typeof coupon!="undefined"&&coupon!=null){
				// 					if (inTime(coupon.fechaInicio,coupon.fechaFin)) {
				// 							objectCupons.push(coupon);
			  //           }
				// 				}
				// 				console.log("keys1",keys.length );
				// 				console.log("keys2",i);
				// 				console.log("keys1",keys2.length );
				// 				console.log("keys2",j);
				// 				if(i == keys.length && j == keys2.length){
				// 						executions = executions+1;
				// 					if (executions ==  keys.length) {
				// 						console.log("entro cupones2",objectCupons);
				// 						console.log("entro cupones3",keys2);
				// 						createCupons(objectCupons, keys);
				// 					}
				// 				}
				// 			}
				//
				//
				// 			/*console.log("snap cupones!",snapshot.val());//TODO
	      //       */
	      //     });
	      // }


	  });
	}


	function inTime(fechaInicio,fechaFinal){
	  var now = new Date();
	  var startDate = new Date(fechaInicio);
	  var endDate = new Date(fechaFinal);
	  if (now>=startDate){
	    if (now<endDate){
	      return true;
	      // console.log("esta en tiempo");
	      // DocumentosCouch.guardarImagenDocumentoBanner(snapshot.val());

	    }
	  }else{
	    return false;
	  }
	}

	function getRefCampañas(id){
	  return firebase.database().ref("campania/"+id);
	}

	function getRefTiendas(type){
	  console.log("iduuuussuuuuaarrriiiooo",infoService.idTienda);
	  //return firebase.database().ref("Tiendas/"+idTienda+"/"+type);
	  return firebase.database().ref("Tiendas/"+idTienda+"/"+type);
	}




	// function getCouponsObject(){
	//   getRefTiendas("cupones").once("value",function(snapshot){
	//     var value=snapshot.val()
	//     var keys = Object.keys(value);
	//     console.log("keys", keys);
	//       for(var i = 0; i< keys.length; i++){
	//           var cupon=value[keys[i]].campaniaId;
	//           console.log("cupon",cupon);
	//           getRefCampañas(cupon).once("value",function(snapshot){
	//             console.log("cupon",snapshot.val().fechaFin);
	//             console.log("cupon",snapshot.val().fechaInicio);
	//             console.log(inTime(snapshot.val().fechaInicio,snapshot.val().fechaFin));
	//             if (inTime(snapshot.val().fechaInicio,snapshot.val().fechaFin)) {
	//
	//             }
	//           });
	//       }
	//
	//   });
	// }

	function createCupons(cupones, idCupones){
		console.log("cupones 1",idCupones );
		console.log("cupones 1",cupones );
		console.log("cupones 2",cupones[0].rsc.length);

 		for( var p = 0 ;p < cupones.length ; p++){
			cupones[p].id = idCupones[p];
			for (var q = 0; q < cupones[p].rsc.length; q++) {
				DocumentosCouch.downloadImage(cupones[p].rsc[q].path);
			}
		}

		var viewCouponsToUseResult = [];
		var viewCouponsUseResult = [];
		var viewCouponsTopResult = [];
		var viewCouponsRedemResult = [];
		console.log("to coupons",cupones);
		//cupones=JSON.parse(cupones);
		sortByLocation(cupones);
		for(var i=0;i<cupones.length;i++){
				var dateFormatted = new Date(cupones[i].fechaFin);
				var dateString = "Vigencia "+dateFormatted.getUTCDate()+" de "+monthNames[dateFormatted.getMonth()]+ " del "+dateFormatted.getFullYear();

			var	coupon={};
			// coupon.imgFabricante ="file:///sdcard/virtualmarket/"+ cupones[i].rsc[0].path;
			// coupon.imgPromocion ="file:///sdcard/virtualmarket/"+ cupones[i].rsc[1].path;
			coupon.imgFabricante =cupones[i].rsc[0].url;
			coupon.imgPromocion =cupones[i].rsc[1].url;
			coupon.promoCode = cupones[i].codigo;
			coupon.numeroCodigo = cupones[i].codigo;
			coupon.imgCodigo = "codigo.png";//TODO
			coupon.vigencia = dateString;
			coupon.titleCoupon = cupones[i].titulo;//TODO
			coupon.promoCoupon = cupones[i].descripcion;
			coupon.id= idCupones[i];
			coupon.agregada = cupones[i].agregada;
			coupon.redimida = cupones[i].redimida;
			coupon.instrucciones = cupones[i].instrucciones;
			coupon.ubicaciones = cupones[i].ubicaciones;
			coupon.condiciones = cupones[i].condiciones;
			coupon.redimidasContador = cupones[i].redimidasContador;
			coupon.limite = cupones[i].limite;

			if (!coupon.redimida && ! coupon.agregada) {
				viewCouponsTopResult.push(coupon);
			}

			if (coupon.agregada) {
				if ( coupon.redimida) {
					viewCouponsRedemResult.push(coupon);
				}else{
					viewCouponsUseResult.push(coupon);
				}
			}else{
				if (coupon.redimida) {
					viewCouponsRedemResult.push(coupon);
				}else{
					viewCouponsToUseResult.push(coupon);
				}
			}
		}

		console.log("couponesss",coupon);
		/*type 0 = no utilizadas 1 = utilizadas */
		createCouponsToUse(viewCouponsToUseResult,'cuponera_table_container_dos',1);
		createCouponsToUse(viewCouponsUseResult,'cuponera_table_container_misCupones',1);
		createCouponsToUse(viewCouponsTopResult,'cuponera_table_container_topCupones',0);
		createCouponsUsed(viewCouponsRedemResult);

	}

});
