app.controller('corteCajaController', function($scope, $location, $rootScope, $sce, $filter,$modalVM,DatecsPrinter,$printService,$q) {

	$rootScope.backHeader=function(){
		window.location = "#mi-negocio-mosaico";
	}

  	// $scope.syncSalesInventory();
	$rootScope.direccion = $location.path();

    // $rootScope.$apply();

	/**
	 * Habilita la rotación únicamente en dispositivos ios.
	 * Return true para habilitar o Return false para deshabilitar.
	 */
	window.shouldRotateToOrientation = function(degrees) {
		return true;
	};

	var CategoriaCorteCaja = function(descripcion,arrInicial) {
		this.descripcion = descripcion;
		this.total = 0;
		this.detalle = [];
		this.agregarDescripcion = function(descripcion, total, suma) {

			if ( typeof suma == "undefined" || suma == null) {
				this.total += (total);
			} else {
				this.total += (suma);
			}

			for (var i = 0; i < this.detalle.length; i++) {
				console.log("descr 1",this.detalle[i].descripcion);
				console.log("descr 2", descripcion);
				if (this.detalle[i].descripcion == descripcion) {
					this.detalle[i].total += total;
					return;
				}
			}
			this.detalle.push({
				descripcion : descripcion,
				total : total
			});
		};

		console.log("arrInicial",arrInicial);
		if(typeof arrInicial!="undefined"&&arrInicial!=null){
			for(var i=0;i<arrInicial.length;i++){
				console.log("arrInicial[i]",arrInicial[i]);
				this.agregarDescripcion(arrInicial[i],0);
			}
		}
	};

	$rootScope.initFirebase(undefined, idTienda);

	/*
	* Proceso para validar transacciones pendientes
	*/
	$scope.validatePendingTransactions = function(){
		if(!$rootScope.startSyncTrans){
			$rootScope.startSyncTrans = true;
			$( ".loading_retos_text" ).html( "Validando transacciones pendientes ..." );
			$('#modalLoadingRetos').modal('show');
			$scope.getTransactionPending().then(
				function (arrayTransaction) {
					if(arrayTransaction && arrayTransaction.length > 0){
						var promises = [];	
						for(var i=0;i<arrayTransaction.length;i++){
							(function(cont){
	
								var objectToSync = arrayTransaction[i];
								var file=(JSON.parse(objectToSync.object));
								var promisePO = $scope.sendTransactionFB(file, objectToSync);
								promises.push(promisePO);
	
							})(i);	
						}
						Promise.all(promises).then(function(){
							$rootScope.startSyncTrans = false;
							$('#modalLoadingRetos').modal('hide');
							corteCajaReady();
						}).catch(function (e){
							$rootScope.startSyncTrans = false;
							console.log("Error al subir las transacciones.");
							toast("Error al subir las transacciones pendientes. Faltarón por reportar "+arrayTransaction.length+" movimientos",5000);
							$('#modalLoadingRetos').modal('hide');
							corteCajaReady()
						});
					}else{
						$rootScope.startSyncTrans = false;
						$('#modalLoadingRetos').modal('hide');
						corteCajaReady();
					}
				}
			).catch(function(){
				$rootScope.startSyncTrans = false;
				$('#modalLoadingRetos').modal('hide');
				corteCajaReady();
			});
		}else{
			corteCajaReady();
		}
	}

	$scope.getTransactionPending = function(){
		var defer = $q.defer();
		// defer.resolve("Detalle de venta guardado.");
		if(dbSql != null){
			var arrayColumns=["*"];
			var condition="type = ?";
			var arrayData = ['transaccion'];
				var fSuccess = function(tx,rs){
					if(rs.rows.length>0){
						defer.resolve(rs.rows);
					}else{
						console.log("Sin transacciones pendientes");
						defer.resolve([]);
					}
				}
				var fError = function(err){
					console.log(err);
					defer.reject();		
				}
			dbSql.selectRows("SyncEntryMoney", arrayColumns, condition, arrayData, fSuccess, fError);
		}else{
			defer.reject();
		}
		return defer.promise;
	}

	$scope.sendTransactionFB = function(file, objectToSync){
		var defer = $q.defer();

		var ref = firebase.database().ref();
        var uploadTask = ref.child("Tiendas/"+idTienda+'/transaccion/').push(file, function(err){
			if(!err){
				var condition = "object = ? and type = ?";
				var arraydataCond = [objectToSync.object,objectToSync.type];
				dbSql.deleteRow("SyncEntryMoney",condition,arraydataCond, function(){
					console.log("Sync y Delete transacción in DB");
					defer.resolve();
				}, function(){
					defer.reject();
				});
			}else{
				defer.reject();
			}
		});

		return defer.promise;
	}

	document.addEventListener("deviceready", $scope.validatePendingTransactions, false);

	var htmlOriginal="";
	$scope.contentHeight={};
	function corteCajaReady() {

		$.get("includes/corteCajaMsg.html",function(original){
			htmlOriginal=original.trim();
		});

		//ABRIR CERRAR SECCIONES
		/*$(".corteCaja-seccion").click(function() {
			var id = $(this).prop("id").substr(9);

			if($("#detalleCorteCaja" + id).css("display")=="none"){
				$(".corteCaja-detalle").hide();
				$("#detalleCorteCaja" + id).toggle();
			}else{
				$(".corteCaja-detalle").hide();
			}
		});*/

		$("#lista-corteCaja").hide();

		getTransacciones(false);

		$("#corteCaja-hoy").click(function(){
			try{
				document.getElementById('corte-title').innerHTML = "B";
				document.getElementById('title-text').innerHTML = "Corte de caja";
			}catch(err){}
			getTransacciones(false);
		});
		$("#corteCaja-Historial").click(function(){
			try{
				document.getElementById('corte-title').innerHTML = "G";
				document.getElementById('title-text').innerHTML = "Historial";
			}catch(err){}
			getCortesCaja();
			$("#fechaInicio-corteCaja").val("");
			$("#fechaFin-corteCaja").val("");
		});

		dev_height = window.innerHeight;//screen.height;
		var parent_container_height = dev_height - 60;//135;
		$("#div-corteCaja").height('80vh');
		$("#content-corteCaja").height('60vh');

		$("#lista-corteCaja").height('70vh');

		var h=parent_container_height - 200;
		$scope.contentHeight={
			"height":"58vh"
		};
		if (!$scope.$$phase) $scope.$apply();

		//CAMBIO DE SECCIONES
		$(".menu-CorteCaja").click(function() {
			var h=parent_container_height - 200;
			if($(this).prop("id")=="corteCaja-entradasalida"){
				h-=15;
			}
			$scope.contentHeight={
				"height":h+"px"
			};
			if (!$scope.$$phase) $scope.$apply();

			var html = $(this).html();
			//$("#titulo-corteCaja").html(html);

			var id = $(this).prop("id");
			var s = id.split("-");
			$(".aux-CorteCaja").removeClass("active");
			$("#aux-" + s[1]).addClass("active");
		});

		//POR FECHA
		$("#aux-Historial button").click(function() {
			if($rootScope.networkStatusConnection){

				if ($("#fechaInicio-corteCaja").val() == "" || $("#fechaFin-corteCaja").val() == "") {
					$scope.messageShow("<strong>¡Upss Ambas fechas son requeridas!</strong>",'3000');
					return;
				}

				var inicio = getFechaFormatoBusquedaUTC($("#fechaInicio-corteCaja").val());
				var fin = getFechaFormatoBusquedaUTC($("#fechaFin-corteCaja").val());
				var fin2 = getFechaFormatoBusquedaUTC($("#fechaFin-corteCaja").val());
				if (inicio > fin2) {
					$scope.messageShow("<strong>¡Upss El rango de fecha es incorrecto!</strong>",'3000');
					return;
				}

				console.log("inicio", inicio);
				console.log("fin", fin);
				getCortePeriodo(inicio, fin);
			}else{
				toast("Verifique su conexión",2000);
			}
		});

		//HISTORICO
		$("#aux-Historial select").change(function() {
			if($rootScope.networkStatusConnection){
				var val = $("#aux-Historial select option:selected").val();
				console.log("selected",val);
				if (val == "") {
					toast("Seleccione un corte de caja",2000);
					return;
				}
				var corte = $("#aux-Historial select option:selected").data("corte");
				console.log("data corte",corte);
				cargarCorteCaja(corte);
			}else{
				toast("Verifique su conexión",2000);
			}
		});

		//AL DIA DE HOY
		$("#corteCaja-guardar").click(function() {
			if($rootScope.networkStatusConnection){
				//MOSTRAR MODAL CONFIRM
				if(typeof snapshotActual=="undefined"||snapshotActual==null){
					$("#modal-sinDatosConfirm").modal("show");
				}else{
					$('#modal-crearCorteConfirm').modal('show');
				}
			}else{
				toast("Verifique su conexión",2000);
			}
		});
		$("#corteCaja-calcular").click(function() {
			if($rootScope.networkStatusConnection){
				getTransacciones(false);
			}else{
				toast("Verifique su conexión",2000);
			}
		});

		//Carga de calendarios
		var todayDate = new Date();
		$('.datepicker').datepicker({
			autoclose: true,
			disableTouchKeyboard: true,
			language: "es",
			format: 'dd/mm/yyyy',
			setDate: todayDate
		});
		$("#fechaInicio-corteCaja").val(todayDate.getDate()+"/"+(todayDate.getMonth()+1)+"/"+todayDate.getFullYear());
		$("#fechaFin-corteCaja").val(todayDate.getDate()+"/"+(todayDate.getMonth()+1)+"/"+todayDate.getFullYear());

	}

	function getCortePeriodo(fechaInicio, fechaFin) {
		fechaFin = (fechaFin.length == 10) ? fechaFin+' 23:59:59.999' : fechaFin;
		var transaccionesRef = firebase.database().ref("Tiendas/" + idTienda + "/corteCaja");
		transaccionesRef.orderByChild("fechaFin").startAt(fechaInicio).endAt(fechaFin).once("value", function(snapshot) {
			mostrarCorteCaja(snapshot);
		});
	}

	function getCortesCaja() {
		var cortesRef = firebase.database().ref("Tiendas/" + idTienda + "/corteCaja");
		cortesRef.orderByChild("fechaFin").once("value", function(snapshot) {//.orderByChild("procesoTerminado").equalTo("OK")

			mostrarCorteCaja(snapshot);
		});
	}

	function mostrarCorteCaja(snapshot){
		if (typeof snapshot != "undefined" && snapshot != null) {
				$("#lista-corteCaja").empty();
				console.log("CORTES", snapshot.val());

				var keys=[];
				snapshot.forEach(function(child) {
				    keys.push(child.key);
				});

				var cortes = snapshot.val();
				//var keys = Object.keys(snapshot.val());

				if (keys.length > 0) {
					$.get("includes/corteCajaLista.html",function(htmlOriginal){
						var contador = 0;
						for (var i = 0; i < keys.length; i++) {
							console.log("objecto para parsear",cortes[keys[i]]);
							var terminado = cortes[keys[i]].procesoTerminado;
							if (terminado == "OK") {

								var html=""+htmlOriginal;
								var fechaFin=cortes[keys[i]].fechaFin.split(" ");

								var fecha = fechaFin[0];
								//var data = cortes[keys[i]].categoria;

								var ventasTotales=0;
								for(var j=0;j<cortes[keys[i]].categoria.length;j++){
									if(cortes[keys[i]].categoria[j].descripcion=="Ventas Totales"){
										ventasTotales=cortes[keys[i]].categoria[j].total
									}
								}

								var msgs = doMessage(cortes[keys[i]]);
								html = html.replace("mensajeParaWhats", "'"+msgs+"'" );
								html = html.replace("mensajeParaEmail", "'"+msgs+"'" );

								var obj={
									data:JSON.stringify(cortes[keys[i]]),
									fecha:fechaFin[0],
									hora:fechaFin[1],
									total:ventasTotales.toFixed(2).replace(/(\d)(?=(\d{3})+\.)/g, '$1,'),
									proyect:$rootScope.proyect
								}

								//$("#aux-Historial select").append("<option value='" + contador + "' data-corte='" + JSON.stringify(data) + "'>" + fecha + "</option>");
								$.each(obj,function(key,value){
									var regExp=new RegExp("{"+key+"}","g");

									html=html.replace(regExp,value);
								});
									///
								$("#lista-corteCaja").prepend(html);

								contador++;
							}

						}

						console.log("bind");
						$(".datosCorteCaja").unbind();
						$(".datosCorteCaja").click(function(){


							var corte=$(this).data("corte");
							var categorias=corte.categoria;
							cargarCorteCaja(categorias,corte.ganancia);

							var show=$("#corteCaja-hoy").data("show");
							$(".tab-corteCaja").hide();
							$("#"+show).show();

							var fechaFin=corte.fechaFin.split(" ");
							$("#porFechaCorte-fecha").html(fechaFin[0]);
							$("#porFechaCorte-hora").html(fechaFin[1]);

							$(".aux-CorteCaja").removeClass("active");
							$("#aux-fecha").addClass("active");

						});
					});
				}

		}
	}

	function getFechaFormatoStr(str) {
		var monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
		var dayNames = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
		var dateFormatted = new Date(str);
		var dateString = dayNames[dateFormatted.getDay()] + " " + dateFormatted.getDate() + " de " + monthNames[dateFormatted.getMonth()] + " del " + dateFormatted.getFullYear();
		return dateString;
	}

	function getFechaFormatoBusqueda(str,aux) {
		var dateFormatted = new Date(str);
		if(typeof aux!="undefined"&&aux!=null){
			dateFormatted.setDate(dateFormatted.getDate() + aux);
		}
		var m = dateFormatted.getMonth();
		m++;
		m = m < 10 ? "0" + m : m;
		var d = dateFormatted.getDate() < 10 ? "0" + dateFormatted.getDate() : dateFormatted.getDate();
		var dateString = dateFormatted.getFullYear() + "-" + m + "-" + d;
		return dateString;
	}

	function getFechaFormatoBusquedaUTC(str,aux) {
    var fecha = str.split('/');
		var dateFormatted = new Date(fecha[1] + '/' + fecha[0] + '/' + fecha[2]);
		if(typeof aux!="undefined"&&aux!=null){
			dateFormatted.setDate(dateFormatted.getDate() + aux);
		}
		var m = dateFormatted.getUTCMonth();
		m++;
		m = m < 10 ? "0" + m : m;
		var d = dateFormatted.getUTCDate() < 10 ? "0" + dateFormatted.getUTCDate() : dateFormatted.getUTCDate();
		var dateString = dateFormatted.getUTCFullYear() + "-" + m + "-" + d;
		return dateString;
	}

	var snapshotActual;
	var corteCajaActual;
	var transaccionesActual;
	function getTransacciones(guardar) {
		$('#modalLoading h1.download_text').text("Espere un momento, se estan realizando los calculos necesarios");
		$('#modalLoading').modal('show');

		setTimeout(function(){
			var transaccionesRef = firebase.database().ref("Tiendas/" + idTienda + "/transaccion");
			transaccionesRef.orderByChild("estado").equalTo(0).once("value", function(snapshot) {
				$('#modalLoading').modal('hide');
				$('#modalLoading h1.download_text').text("Actualizando información");
				setTimeout(function(){
					$scope.valorDineroEnCaja = 0;
					if (!$scope.$$phase) $scope.$apply();

					let transactions = $scope.validProccessTransaction(snapshot.val())


					calcularCorteDeCaja(transactions, guardar);
					snapshotActual=transactions;
				},200);
			});
		},200);
	}

	$scope.validProccessTransaction = function(transacciones){
		let arrayTempCC = [];
		for (var item in transacciones) {
			if (!arrayTempCC[transacciones[item].idVenta+"-"+transacciones[item].idProd+((transacciones[item].idVenta == '-1')?transacciones[item].fecha : '')] && !transacciones[item].isOffer) {
				arrayTempCC[transacciones[item].idVenta+"-"+transacciones[item].idProd+((transacciones[item].idVenta == '-1')?transacciones[item].fecha : '')] = true;
			}else if(!transacciones[item].isOffer){
				delete transacciones[item];
			}
		}
		return transacciones;
	}

	$("#botonConfirmarCorte").click(function(){
		if($rootScope.networkStatusConnection){
			guardarCorteCaja(corteCajaActual, transaccionesActual);
			$('#modal-crearCorteConfirm').modal('hide');
		}else{
			toast("Verifique su conexión",2000);
		}
	});


	////////////////////////////////////
	//FUNCION QUE VALIDA TIPOS DE DATO//
	////////////////////////////////////
	function validarDatosTransacciones(transaccion){
		if(isNaN(parseInt(transaccion.tipo))){
			return false;
		}

		if(isNaN(parseInt(transaccion.tipoPago))){
			return false;
		}

		if(isNaN(parseInt(transaccion.tipoTransaccion))){
			return false;
		}

		if(isNaN(parseFloat(transaccion.monto))){
			return false;
		}

		if(isNaN(parseFloat(transaccion.ganancia))){
			return false;
		}

		return true;
	}


	function calcularCorteDeCaja(transacciones, guardar) {

		if ( typeof transacciones == "undefined" || transacciones == null) {
			/*$("#content-corteCaja").empty();
			$("#content-corteCaja").append("Sin resultados");*/
			//TODO
			cargarCorteCaja([],0);
		}

		var keys = Object.keys(transacciones);

		console.log("KEYS",keys);

		if (keys.length == 0) {
			return;
		}

		var corteCaja = {
			fechaInicio : transacciones[keys[0]].fecha,
			fechaFin : transacciones[keys[0]].fecha,
			ganancia : 0,//transacciones[keys[0]].ganancia,

			categoria : [
			new CategoriaCorteCaja("Ventas Totales",["En efectivo","Con tarjeta","Fiado","Devoluciones de venta"]), //0
			new CategoriaCorteCaja("Ventas por Fabricante"), //1
			new CategoriaCorteCaja("Ventas por Subcategoria"), //2
			new CategoriaCorteCaja(
				"Dinero en Caja",
				[
					"Fondo",
					"Ventas en Efectivo",
					"Abonos en Efectivo",
					"Tiempo Aire",
					"Pago de Servicios",
					"Tarjetas Virtuale",
					"Entradas",
					"Salidas",
					"Venta Wi-Fi",
					"Pago a Proveedores",
					"Devoluciones en efectivo",
					"Devoluciones fiado",
					"Ventas Super Multiplicador",
					"Ventas Gana Gol"
				]
			), //3
			//
			new CategoriaCorteCaja("Entrada de Efectivo"), //4
			new CategoriaCorteCaja("Pago a Proveedores"), //5
			new CategoriaCorteCaja("Salida en Efectivo"), //6
			new CategoriaCorteCaja("Pagos de Crédito"), //7
			new CategoriaCorteCaja("Condonación del Cliente"),//8
			new CategoriaCorteCaja("No. Totales")//9
			]
		};


		if (keys.length > 0) {
			var idsVenta=[];

			for (var i = 0; i < keys.length; i++) {

				if(!validarDatosTransacciones(transacciones[keys[i]])){
					toast("Error en guardado de datos favor de comunicarse con EyPago",5000);
					return;
				}

				var fecha = new Date(transacciones[keys[i]].fecha);

				var inicio = new Date(corteCaja.fechaInicio);
				if (fecha < inicio) {
					corteCaja.fechaInicio = transacciones[keys[i]].fecha;
				}

				var fin = new Date(corteCaja.fechaFin);
				if (fin < fecha) {
					corteCaja.fechaFin = transacciones[keys[i]].fecha;
				}

				if (transacciones[keys[i]].tipo != 2) {
					corteCaja.ganancia += transacciones[keys[i]].ganancia;
				} else {
					corteCaja.ganancia -= transacciones[keys[i]].ganancia;
				}

				//VENTAS TOTALES
				var ventasTotalesDetalle = "";
				console.log("ventas totales",transacciones[keys[i]]);
				transacciones[keys[i]].tipoPago=parseInt(transacciones[keys[i]].tipoPago);
				switch(transacciones[keys[i]].tipoPago) {
				case 1:
					//PARA NO AGREGAR ENTRADA A BOLSA EFECTIVO
					if(transacciones[keys[i]].tipoTransaccion == 6){
						break;
					}

					//EFECTIVO
			 		if (transacciones[keys[i]].tipoTransaccion != 2 && transacciones[keys[i]].tipoTransaccion != 3){
						ventasTotalesDetalle = "En efectivo";
						//
						// console.log("idventa", transacciones[keys[i]].idVenta);
 						// console.log("index offf",idsVenta.indexOf(transacciones[keys[i]].idVenta));
 						if(transacciones[keys[i]].tipo!=2){
							if(idsVenta.indexOf(transacciones[keys[i]].idVenta)== -1){
								corteCaja.categoria[9].agregarDescripcion("No. Ventas Efectivo",1,1);
								idsVenta.push(transacciones[keys[i]].idVenta);
							}else if (idsVenta.indexOf(transacciones[keys[i]].idVenta) != -1 && transacciones[keys[i]].idVenta == "-1") {
								corteCaja.categoria[9].agregarDescripcion("No. Ventas Efectivo",1,1);
								idsVenta.push(transacciones[keys[i]].idVenta);
							}
						}
				 	 }

					break;
				case 2:

				if ( transacciones[keys[i]].tipoTransaccion != 2 && transacciones[keys[i]].tipoTransaccion != 3){

					//TARJETA CREDITO
					ventasTotalesDetalle = "Con tarjeta";
					//
					if(idsVenta.indexOf(transacciones[keys[i]].idVenta)== -1){
						corteCaja.categoria[9].agregarDescripcion("No. Ventas Tarjeta",1,1);
						idsVenta.push(transacciones[keys[i]].idVenta);
					}else if (idsVenta.indexOf(transacciones[keys[i]].idVenta) != -1 && transacciones[keys[i]].idVenta == "-1") {
						corteCaja.categoria[9].agregarDescripcion("No. Ventas Efectivo",1,1);
						idsVenta.push(transacciones[keys[i]].idVenta);
					}
				}
					break;
				case 3:
				if ( transacciones[keys[i]].tipoTransaccion != 2 && transacciones[keys[i]].tipoTransaccion != 3){

					//TARJETA DEBITO
					ventasTotalesDetalle = "Con tarjeta";
					//
					if(idsVenta.indexOf(transacciones[keys[i]].idVenta)== -1){
						corteCaja.categoria[9].agregarDescripcion("No. Ventas Tarjeta",1,1);
						idsVenta.push(transacciones[keys[i]].idVenta);
					}else if (idsVenta.indexOf(transacciones[keys[i]].idVenta) != -1 && transacciones[keys[i]].idVenta == "-1") {
						corteCaja.categoria[9].agregarDescripcion("No. Ventas Efectivo",1,1);
						idsVenta.push(transacciones[keys[i]].idVenta);
					}
				}
					break;
				case 4:
					//MOVIL
					//ventasTotalesDetalle="Movil";
					break;
				case 5:
					//FIADO
					ventasTotalesDetalle = "Fiado";
					//
					if(idsVenta.indexOf(transacciones[keys[i]].idVenta)== -1){
						corteCaja.categoria[9].agregarDescripcion("No. Ventas Fiado",1,1);
						idsVenta.push(transacciones[keys[i]].idVenta);
					}else if (idsVenta.indexOf(transacciones[keys[i]].idVenta) != -1 && transacciones[keys[i]].idVenta == "-1") {
						corteCaja.categoria[9].agregarDescripcion("No. Ventas Efectivo",1,1);
						idsVenta.push(transacciones[keys[i]].idVenta);
					}
					break;
				case 6:
					//BOLSA
					//ventasTotalesDetalle="Bolsa";
					break;
				case 7:
					//PENDIENTE
					//ventasTotalesDetalle="Pendiente";
					break;
				case 8:
					//Tarjeta externa
					ventasTotalesDetalle="TjExt-"+transacciones[keys[i]].lectorId;
					if(idsVenta.indexOf(transacciones[keys[i]].idVenta)== -1){
						corteCaja.categoria[9].agregarDescripcion("TjExt-"+transacciones[keys[i]].lectorId,1,1);
						idsVenta.push(transacciones[keys[i]].idVenta);
					}else if (idsVenta.indexOf(transacciones[keys[i]].idVenta) != -1 && transacciones[keys[i]].idVenta == "-1") {
						corteCaja.categoria[9].agregarDescripcion("No. Ventas Efectivo",1,1);
						idsVenta.push(transacciones[keys[i]].idVenta);
					}
					break;
				default:
					ventasTotalesDetalle = "";
					break;
				}
				if (ventasTotalesDetalle != "") {
					if (transacciones[keys[i]].tipo != 2) {
						corteCaja.categoria[0].agregarDescripcion(ventasTotalesDetalle, transacciones[keys[i]].monto);
					} else {
						//PROBLEMAS CON DEVOLUCION OTRO
						if(transacciones[keys[i]].tipoTransaccion!=4 && transacciones[keys[i]].tipoTransaccion!=1)
							corteCaja.categoria[0].agregarDescripcion(ventasTotalesDetalle, -1 * transacciones[keys[i]].monto);
					}
				}

				//DEVOLUCIONES DE VENTA
				if (transacciones[keys[i]].tipo == 2 && transacciones[keys[i]].tipoTransaccion == 1)
					corteCaja.categoria[0].agregarDescripcion("Devoluciones de venta", parseFloat(transacciones[keys[i]].monto)*-1);

				//VENTA POR FABRICANTE
				if (transacciones[keys[i]].fab != -1) {
					if (transacciones[keys[i]].tipo != 2) {
						corteCaja.categoria[1].agregarDescripcion(transacciones[keys[i]].fab, transacciones[keys[i]].monto);
					} else {
						corteCaja.categoria[1].agregarDescripcion(transacciones[keys[i]].fab, -1 * transacciones[keys[i]].monto);
					}
				}

				//VENTAS POR SUBCATEGORIA
				if (transacciones[keys[i]].subCat != -1) {
					if (transacciones[keys[i]].tipo != 2) {
						corteCaja.categoria[2].agregarDescripcion(transacciones[keys[i]].subCat, transacciones[keys[i]].monto);
					} else {
						corteCaja.categoria[2].agregarDescripcion(transacciones[keys[i]].subCat, -1 * transacciones[keys[i]].monto);
					}
				}

				//DINERO EN CAJA
				var dineroCajaDetalle = "";
				var suma = null;
				if (transacciones[keys[i]].tipo == 1) {//ENTRADAS
					switch(transacciones[keys[i]].tipoTransaccion) {
					case 1:
						//VENTA
						dineroCajaDetalle = "Ventas en Efectivo";
						//

						break;
					case 2:
						//ABONO
						dineroCajaDetalle = "Abonos en Efectivo";
						//
						//Pago de credito
						var fecha = transacciones[keys[i]].fecha.split(" ");
						corteCaja.categoria[7].agregarDescripcion(fecha[1].substring(0, 5) + "$+" + transacciones[keys[i]].descripcion, transacciones[keys[i]].monto);
						break;
					case 3:
						//FONDO CAJA
						dineroCajaDetalle = "Fondo";
						//
						break;
					case 4:
						//P S
						dineroCajaDetalle = "Pago de Servicios";
						//
						break;
					case 5:
						//P T A
						dineroCajaDetalle = "Tiempo Aire";
						//
						break;
					case 6:
						//OTROS
						dineroCajaDetalle = "Entradas";
						//
						//Entrada de Efectivo
						var fecha = transacciones[keys[i]].fecha.split(" ");
						corteCaja.categoria[4].agregarDescripcion(fecha[1].substring(0, 5) + "$+" + transacciones[keys[i]].descripcion, transacciones[keys[i]].monto);

						break;
					case 7:
						//WIFI
						dineroCajaDetalle = "Venta Wi-Fi";
						//
						break;
					case 8:
						//T E
						dineroCajaDetalle = "Tarjetas Virtuales";
						//
						break;
					case 9:
						//SUPER MULTIPLICADOR
						dineroCajaDetalle = "Ventas Super Multiplicador";
						//
						break;
					case 10:
						//GANA GOL
						dineroCajaDetalle = "Ventas Gana Gol";
						//
						break;
					default:
						dineroCajaDetalle = "";
						break;
					}
				} else if (transacciones[keys[i]].tipo == 2) {//SALIDAS
					switch(transacciones[keys[i]].tipoTransaccion) {
					case 1:
						//DEVOLUCION
						if (transacciones[keys[i]].tipoPago == 1) {
							dineroCajaDetalle = "Devoluciones en efectivo";
							//
							suma = 0;

							console.log("vewntas efectivo",transacciones[keys[i]].monto);
							corteCaja.categoria[3].agregarDescripcion("Ventas en Efectivo", -1 * transacciones[keys[i]].monto);

							//
							corteCaja.categoria[3].agregarDescripcion("Salidas", transacciones[keys[i]].monto, -1 * transacciones[keys[i]].monto);

							//Salida en Efectivo
							var fecha = transacciones[keys[i]].fecha.split(" ");
							corteCaja.categoria[6].agregarDescripcion(fecha[1].substring(0, 5) + "$+" + transacciones[keys[i]].descripcion, transacciones[keys[i]].monto);

						} else if (transacciones[keys[i]].tipoPago == 5) {
							dineroCajaDetalle = "Devoluciones fiado";
							//
							suma = 0;
							//
						} else {
							dineroCajaDetalle = "";
						}
						suma = 0;
						break;
					case 2:
						//PROVEEDOR
						dineroCajaDetalle = "Pago a Proveedor";
						//
						suma = -1 * transacciones[keys[i]].monto;
						//Pago a proovedor
						var fecha = transacciones[keys[i]].fecha.split(" ");
						corteCaja.categoria[5].agregarDescripcion(fecha[1].substring(0, 5) + "$+" + transacciones[keys[i]].descripcion, transacciones[keys[i]].monto);
						break;
					case 3:
						//NEGOCIO
						/*dineroCajaDetalle="Negocio";
						 break;*/
						dineroCajaDetalle = "Salidas";
						//
						suma = -1 * transacciones[keys[i]].monto;

						//Salida en Efectivo
						var fecha = transacciones[keys[i]].fecha.split(" ");
						corteCaja.categoria[6].agregarDescripcion(fecha[1].substring(0, 5) + "$+" + transacciones[keys[i]].descripcion, transacciones[keys[i]].monto);
						break;
					case 4:
						//OTROS
						dineroCajaDetalle = "Salidas";
						//
						suma = -1 * transacciones[keys[i]].monto;

						//Salida en Efectivo
						var fecha = transacciones[keys[i]].fecha.split(" ");
						corteCaja.categoria[6].agregarDescripcion(fecha[1].substring(0, 5) + "$+" + transacciones[keys[i]].descripcion, transacciones[keys[i]].monto);
						break;
					case 5:
						//CONDONACION
						dineroCajaDetalle = "";
						//"Condonacion";
						//Condonación
						var fecha = transacciones[keys[i]].fecha.split(" ");
						corteCaja.categoria[8].agregarDescripcion(fecha[1].substring(0, 5) + "$+" + transacciones[keys[i]].descripcion, transacciones[keys[i]].monto);
						break;
					default:
						dineroCajaDetalle = "";
						break;
					}
				}

				if (dineroCajaDetalle != "")
					corteCaja.categoria[3].agregarDescripcion(dineroCajaDetalle, transacciones[keys[i]].monto, suma);
			}
		}

		var file = corteCaja;
		var metadata = {};

		cargarCorteCaja(corteCaja.categoria,corteCaja.ganancia);

		corteCajaActual=corteCaja;
		transaccionesActual=transacciones;

		/*if ( typeof guardar != "undefined" && guardar != null && guardar) {
			guardarCorteCaja(corteCaja, transacciones);
		}*/
	}
	$scope.valorDineroEnCaja;
	$scope.corteMostrado={}
	function cargarCorteCaja(categorias,ganancia) {
		$scope.corteMostrado={}
		for(var i=0;i<categorias.length;i++){
			var detalle={};
			if(typeof categorias[i].detalle!="undefined"&&categorias[i].detalle!=null){
				for(var j=0;j<categorias[i].detalle.length;j++){
					console.log("categorias corte de caja",categorias[i].detalle);
					if(categorias[i].descripcion=="No. Totales"){
						detalle[categorias[i].detalle[j].descripcion]=categorias[i].detalle[j].total;
					}else{
						detalle[categorias[i].detalle[j].descripcion]=parseFloat(categorias[i].detalle[j].total).toFixed(2);
					}
				}
			}
			$scope.corteMostrado[categorias[i].descripcion]={};
			if(categorias[i].descripcion=="No. Totales"){
				$scope.corteMostrado[categorias[i].descripcion].total=categorias[i].total;
			}else{
				$scope.corteMostrado[categorias[i].descripcion].total=parseFloat(categorias[i].total).toFixed(2);
			}


			$scope.corteMostrado[categorias[i].descripcion].detalle=detalle;
			console.log("corte mostradoaaaaaa ",$scope.corteMostrado[categorias[i].descripcion].detalle);
			console.log("corte mostradoaaaaaa ",detalle);
			console.log("corte mostradoaaaaaa ",$scope.corteMostrado[categorias[i].descripcion].detalle);
			console.log("corte mostradoaaaaaa ",$scope.corteMostrado[categorias[i].descripcion].detalle);
			var a = Object.keys($scope.corteMostrado[categorias[i].descripcion].detalle);
			console.log("aaa",a.length);
			if (a.length > 1) {
				var objectToSend = angular.copy( $scope.corteMostrado[categorias[i].descripcion].detalle);
				objectToSend.idUsuario = infoService.idTienda;
			}
			console.log("corte mostradoaaaaaa ", categorias[i].descripcion);


		}

		var dineroEnCaja=$scope.corteMostrado["Dinero en Caja"];

		if(typeof dineroEnCaja!="undefined"&&dineroEnCaja!=null){
			//VENTAS EN EFECTIVO
			// $scope.corteMostrado["Dinero en Caja"].detalle["Ventas en Efectivo"]=sumarForzando([
			// 	dineroEnCaja.detalle["Ventas en Efectivo"],
			// 	dineroEnCaja.detalle["Ventas Gana Gol"],
			// 	dineroEnCaja.detalle["Ventas Super Multiplicador"],
			// 	dineroEnCaja.detalle["Tarjetas Virtuales"],
			// 	dineroEnCaja.detalle["Venta Wi-Fi"],
			// 	dineroEnCaja.detalle["Pago de Servicios"],
			// 	dineroEnCaja.detalle["Tiempo Aire"]
			// ]);

			//SALIDAS
			$scope.corteMostrado["Dinero en Caja"].detalle["Salidas"]=sumarForzando([
				dineroEnCaja.detalle["Salidas"],
				dineroEnCaja.detalle["Pago Proveedores"]
			]);
		}

		$scope.corteMostrado.ganancia=ganancia.toFixed(2);

		if (!$scope.$$phase) $scope.$apply();

		/*$("#content-corteCaja").empty();

		var i = 0;
		var html = "";
		$.each(categorias, function() {
			html += '<div class="corteCaja-seccion" id="corteCaja-' + i + '">';
			html += '	<div class="descripcion-corteCaja">' + this.descripcion + '</div>';
			html += '	<div class="total-corteCaja">' + this.total.toFixed(2) + '</div>';
			//html+='	<div style="clear:both"></div>';
			html += '</div>';
			html += '<div class="corteCaja-detalle" id="detalleCorteCaja-' + i + '">';
			html += '	<ul>';
			if(typeof this.detalle=="undefined"||this.detalle==null||this.detalle.length==0){
				html += '<li>Sin resultados</li>';
			}else{
				$.each(this.detalle, function() {
					html += '<li>';
					html += '	<span class="descripcion-corteCaja">' + this.descripcion + '</span>';
					html += '	<span class="total-corteCaja">' + this.total.toFixed(2) + '</span>';
					html += '</li>';
				});
			}
			html += '	</ul>';
			html += '</div>';
			i++;
		});

		$("#content-corteCaja").append(html);

		$(".corteCaja-seccion").click(function() {
			var id = $(this).prop("id").substr(9);
			//$(".corteCaja-detalle").hide();
			$("#detalleCorteCaja" + id).toggle();
		});*/

		$scope.valorDineroEnCaja;

		var dFondo = parseFloat($scope.corteMostrado["Dinero en Caja"].detalle["Fondo"]);
		var dEfectivo = parseFloat($scope.corteMostrado["Ventas Totales"].detalle["En efectivo"]);
		var dAEfectivo = parseFloat($scope.corteMostrado["Dinero en Caja"].detalle["Abonos en Efectivo"] );
		var dEntradas = parseFloat($scope.corteMostrado["Dinero en Caja"].detalle["Entradas"]);
		var dSalidas = parseFloat($scope.corteMostrado["Dinero en Caja"].detalle["Salidas"]);

		dFondo=isNaN(dFondo)?0:dFondo;
		dEfectivo=isNaN(dEfectivo)?0:dEfectivo;
		dAEfectivo=isNaN(dAEfectivo)?0:dAEfectivo;
		dEntradas=isNaN(dEntradas)?0:dEntradas;
		dSalidas=isNaN(dSalidas)?0:dSalidas;

		var tot = (dFondo + dEfectivo + dAEfectivo + dEntradas) - dSalidas;

		//Restar pago a provedor
		var dProveedor=parseFloat($scope.corteMostrado["Dinero en Caja"].detalle["Pago a Proveedor"]);
		dProveedor=isNaN(dProveedor)?0:dProveedor;
		tot-=dProveedor;//TODO

		console.log("supermulto ",$scope.corteMostrado["Dinero en Caja"].detalle["Ventas Super Multiplicador"]);
		console.log("supermulto ",$scope.corteMostrado["Dinero en Caja"].detalle["Ventas Gana Gol"]);

		$scope.corteMostrado["Dinero en Caja"].detalle["Ventas Super Multiplicador"] ;

		$scope.valorDineroEnCaja = tot.toFixed(2);
		$scope.valorDineroEnCajaAux = angular.copy($scope.valorDineroEnCaja);
		$scope.corteMostradoAux = angular.copy($scope.corteMostrado);

		if (!$scope.$$phase) $scope.$apply();

		console.warn($scope.corteMostradoAux);

	}

	function sumarForzando(arr){
		var resultado=0;
		for(var i=0;i<arr.length;i++){
			var aSumar=parseFloat(arr[i]);
			console.log("sumas  ",aSumar);
			if(!isNaN(aSumar)){
				resultado+=aSumar;
			}
		}
		return resultado.toFixed(2);
	}

	function guardarCorteCaja(corteCaja, transacciones) {

		if(typeof corteCaja=="undefined"||corteCaja==null||typeof transacciones=="undefined"||transacciones==null){
			setTimeout(function(){
				guardarCorteCaja(corteCaja, transacciones);
			},1000);
			return;
		}

		var d=new Date();
		var t=d.getTime();
		var f=corteCaja.fechaFin;

		corteCaja.procesoTerminado="OK";
		corteCaja.id=""+t;

		var aux=JSON.stringify(corteCaja);

		var newKey = firebase.database().ref("Tiendas/"+idTienda).child('corteCaja').push().key;
		firebase.database().ref("Tiendas/"+idTienda+"/corteCaja/"+newKey).set(JSON.parse(aux));

		firebase.database().ref("Tiendas/"+idTienda+"/corteCaja/"+newKey).once("value",function(snapshot){
			var corteGenerado=snapshot.val();
			if(typeof snapshot.val()!="undefined"){

				$("#guardadoExitoso").fadeIn();
				let objPrint = corteCaja;
				objPrint.valorDineroEnCaja = $scope.valorDineroEnCajaAux;
				$scope.confirmPrintCorteTPV(objPrint);
				setTimeout(function(){
					$("#guardadoExitoso").fadeOut();
				}, 3000);

				var contador=$("#aux-Historial select option").length;
				var fecha = getFechaFormatoStr(f);
				$("#aux-Historial select").append("<option value='" + contador + "' data-corte='" + JSON.stringify(corteCaja.categoria) + "'>" + fecha + "</option>");

				//ACTUALIZAR TRANSACCIONES
				//var keys2=Object.keys(transacciones);
				var keys=Object.keys(transacciones);
				if(keys.length>0){
				  for(var i=0;i<keys.length;i++){
					  if(keys[i]){
						  firebase.database().ref("Tiendas/"+idTienda+"/transaccion/"+keys[i]).remove();
					  }
				  }
				}
				getTransacciones(false);
			}else{
				//TODO
				toast("No se pudo realizar el corte de caja, valide su conexión a internet",2000);
			}
		});
	}

	function crearNuevoCorteCaja(f){
		var nuevoCorte={
			fechaInicio:f,
			procesoTerminado:"BAD"
		};

		var newKey = firebase.database().ref("Tiendas/"+idTienda).child('corteCaja').push().key;
		firebase.database().ref("Tiendas/"+idTienda+"/corteCaja/"+newKey).set(nuevoCorte);

	}


	function doMessage(string){
		/*var message = "Corte de Caja "+string.fechaInicio+" al "+string.fechaFin+" \\n\\n";
			for (var i = 0; i < string.categoria.length; i++) {
				message = message + string.categoria[i].descripcion+"\\n Detalle: \\n";
				if(typeof string.categoria[i].detalle !="undefined" && string.categoria[i].detalle != null){
					for (var j = 0; j < string.categoria[i].detalle.length; j++) {
						 message =  message + string.categoria[i].detalle[j].descripcion+"\\n\\n  Total: "+string.categoria[i].detalle[j].total+"\\n";
					}
				}
				message = message+"\\n Total: $"+ string.categoria[i].total+"\\nGanancia: $"+string.ganancia+"\\n\\n";
			}
			return message;*/
		console.log("doMessage",string);

		var categorias=string.categoria;
		var ganancia=string.ganancia;

		//COPIADO DE CARGAR CORTE DE CAJA
		var corteMostrado={}
		for(var i=0;i<categorias.length;i++){
			var detalle={};
			if(typeof categorias[i].detalle!="undefined"&&categorias[i].detalle!=null){
				for(var j=0;j<categorias[i].detalle.length;j++){
					console.log("categorias corte de caja",categorias[i].detalle);
					if(categorias[i].descripcion=="No. Totales"){
						detalle[categorias[i].detalle[j].descripcion]=categorias[i].detalle[j].total;
					}else{

						detalle[categorias[i].detalle[j].descripcion]=parseFloat(categorias[i].detalle[j].total).toFixed(2);
					}
				}
			}
			corteMostrado[categorias[i].descripcion]={};
			if(categorias[i].descripcion=="No. Totales"){
				corteMostrado[categorias[i].descripcion].total=categorias[i].total;
			}else{
				corteMostrado[categorias[i].descripcion].total=parseFloat(categorias[i].total).toFixed(2);
			}


			corteMostrado[categorias[i].descripcion].detalle=detalle;
		}

		var dineroEnCaja=corteMostrado["Dinero en Caja"];

		if(typeof dineroEnCaja!="undefined"&&dineroEnCaja!=null){
			//VENTAS EN EFECTIVO
			// $scope.corteMostrado["Dinero en Caja"].detalle["Ventas en Efectivo"]=sumarForzando([
			// 	dineroEnCaja.detalle["Ventas en Efectivo"],
			// 	dineroEnCaja.detalle["Ventas Gana Gol"],
			// 	dineroEnCaja.detalle["Ventas Super Multiplicador"],
			// 	dineroEnCaja.detalle["Tarjetas Virtuales"],
			// 	dineroEnCaja.detalle["Venta Wi-Fi"],
			// 	dineroEnCaja.detalle["Pago de Servicios"],
			// 	dineroEnCaja.detalle["Tiempo Aire"]
			// ]);

			//SALIDAS
			corteMostrado["Dinero en Caja"].detalle["Salidas"]=sumarForzando([
				dineroEnCaja.detalle["Salidas"],
				dineroEnCaja.detalle["Pago Proveedores"]
			]);
		}

		corteMostrado.ganancia=ganancia.toFixed(2);

		var valorDineroEnCaja;

		var dFondo = parseFloat(corteMostrado["Dinero en Caja"].detalle["Fondo"]);
		var dEfectivo = parseFloat(corteMostrado["Ventas Totales"].detalle["En efectivo"]);
		var dAEfectivo = parseFloat(corteMostrado["Dinero en Caja"].detalle["Abonos en Efectivo"] );
		var dEntradas = parseFloat(corteMostrado["Dinero en Caja"].detalle["Entradas"]);
		var dSalidas = parseFloat(corteMostrado["Dinero en Caja"].detalle["Salidas"]);

		var tot = (dFondo + dEfectivo + dAEfectivo + dEntradas) - dSalidas;


		//Cargar total venta con lector externo
		var VentaTotalLectorExterno="";
		if(typeof corteMostrado['Ventas Totales'] != "undefined"){
			for (let index = 0; index < $scope.arrayLectores.length; index++) {
				var lector = $scope.arrayLectores[index];
				if(lector.id == 1 && corteMostrado["Ventas Totales"].detalle["Con tarjeta"]){
					VentaTotalLectorExterno+=lector.nombre+" \\t $"+corteMostrado["Ventas Totales"].detalle["Con tarjeta"]+" \\n ";
				}else if(corteMostrado['Ventas Totales'].detalle["TjExt-"+lector.id]){
					VentaTotalLectorExterno+=lector.nombre+" \\t $"+corteMostrado['Ventas Totales'].detalle["TjExt-"+lector.id]+" \\n ";
				}
			}
		}

		//Cargar clientes atendidos de lector externo
		var NoTotalLectorExterno="";
		if(typeof corteMostrado['No. Totales'] != "undefined"){
			for (let index = 0; index < $scope.arrayLectores.length; index++) {
				var lector = $scope.arrayLectores[index];
				if(lector.id == 1 && corteMostrado["No. Totales"].detalle["No. Ventas Tarjeta"]){
					NoTotalLectorExterno+=lector.nombre+" \\t "+(typeof corteMostrado["No. Totales"].detalle["No. Ventas Tarjeta"]=="undefined"?0:corteMostrado["No. Totales"].detalle["No. Ventas Tarjeta"])+" \\n ";
				}else if(corteMostrado['No. Totales'].detalle["TjExt-"+lector.id]){
					NoTotalLectorExterno+=lector.nombre+" \\t "+corteMostrado['No. Totales'].detalle["TjExt-"+lector.id]+" \\n ";
				}
			}
		}

		console.log("supermulto ",corteMostrado["Dinero en Caja"].detalle["Ventas Super Multiplicador"]);
		console.log("supermulto ",corteMostrado["Dinero en Caja"].detalle["Ventas Gana Gol"]);

		corteMostrado["Dinero en Caja"].detalle["Ventas Super Multiplicador"] ;

		valorDineroEnCaja = tot.toFixed(2);

		subcategoria="";
		if(typeof corteMostrado['Ventas por Subcategoria'] != "undefined"){
			var s=corteMostrado['Ventas por Subcategoria'].detalle;
			var keysS=Object.keys(s);
			for(var i=0;i<keysS.length;i++){
				subcategoria+=keysS[i]+" \\t "+s[keysS[i]]+" \\n ";
			}
		}

		if(typeof corteMostrado['Ventas por Fabricante'] != "undefined"){
			fabricante="";
			var f=corteMostrado['Ventas por Fabricante'].detalle;
			var keysF=Object.keys(f);
			for(var i=0;i<keysF.length;i++){
				fabricante+=keysF[i]+" \\t "+f[keysF[i]]+" \\n ";
			}
		}

		obj={
			fecha:string.fechaFin,

			ventaTotal:corteMostrado["Ventas Totales"].total,
			efectivo:corteMostrado["Ventas Totales"].detalle["En efectivo"],
			tarjetaCredito:corteMostrado["Ventas Totales"].detalle["Con tarjeta"],
			vales:"0.00",
			fiado:corteMostrado["Ventas Totales"].detalle["Fiado"],

			ganancia:corteMostrado.ganancia,

			dineroEnCaja:valorDineroEnCaja,
			fondoInicial:corteMostrado["Dinero en Caja"].detalle["Fondo"],
			ventaEnEfectivo:corteMostrado["Ventas Totales"].detalle["En efectivo"],
			abonosEnEfectivo:corteMostrado["Dinero en Caja"].detalle["Abonos en Efectivo"],
			entradas:corteMostrado["Dinero en Caja"].detalle["Entradas"],
			salidas:corteMostrado["Dinero en Caja"].detalle["Salidas"],

			clientesAtendidos:corteMostrado["No. Totales"].total,
			efectivoClientes:typeof corteMostrado["No. Totales"].detalle["No. Ventas Efectivo"]=="undefined"?0:corteMostrado["No. Totales"].detalle["No. Ventas Efectivo"],
			tarjetaCreditoClientes:typeof corteMostrado["No. Totales"].detalle["No. Ventas Tarjeta"]=="undefined"?0:corteMostrado["No. Totales"].detalle["No. Ventas Tarjeta"],
			valesClientes:"0",
			fiadoClientes:typeof corteMostrado["No. Totales"].detalle["No. Ventas Fiado"]=="undefined"?0:corteMostrado["No. Totales"].detalle["No. Ventas Fiado"],

			tiempoAire:corteMostrado["Dinero en Caja"].detalle["Tiempo Aire"],
			pagoDeServicio:corteMostrado["Dinero en Caja"].detalle["Pago de Servicios"],
			codigoDeRecarga:typeof corteMostrado["Dinero en Caja"].detalle["Tarjetas Virtuales"]=="undefined"?0:corteMostrado["Dinero en Caja"].detalle["Tarjetas Virtuales"],
			superMultiplicador:corteMostrado["Dinero en Caja"].detalle["Ventas Super Multiplicador"],
			ganagol:corteMostrado["Dinero en Caja"].detalle["Ventas Gana Gol"],
			ventasPorSubcategoria:subcategoria,
			ventasPorFabricante:fabricante,
			ventasTarjetas:VentaTotalLectorExterno,
			clientesTarjetas:NoTotalLectorExterno
		};

		$scope.obj = obj;
		var html=htmlOriginal+"";

		var keys=Object.keys(obj);

		for(var i=0;i<keys.length;i++){
			var regExp=new RegExp("{"+keys[i]+"}","g");
			html=html.replace(regExp,obj[keys[i]]);
		}

		return html;

	}

	//////////////////////
	/* ENTRADA /SALIDA */
	////////////////////

	//TABS
	$scope.tabEntradaSalalida="entrada";
	$scope.actualizarTabEntradaSalida=function(seleccion){



		dev_height = window.innerHeight;//screen.height;
		var parent_container_height = dev_height - 60;//135;
		var h=parent_container_height - 215;
		$scope.contentHeight={
			"height":""+h+"px"
		};
		if (!$scope.$$phase) $scope.$apply();

		console.log("$scope.contentHeight",$scope.contentHeight);

		$scope.tabEntradaSalalida=seleccion;

		//$(".tabCajaMenu").removeClass("activo");
		//$("#tab"+seleccion).addClass("activo");

		if(seleccion=="entrada"){
			limpiarCamposFormularioEntrada();
			$("#descripcionSalida").css("display","block");
			$("#descripcionSalida").val('');
			$("#select-proveedor").css("display","none");
			$("#tabentrada").addClass("btn-cancel-modal");
			$("#tabentrada").removeClass("btn-success-modal");
			$("#tabsalida").addClass("btn-success-modal");
			$("#tabsalida").removeClass("btn-cancel-modal");    
		}else if(seleccion=="salida"){
			limpiarCamposFormularioSalida();
			$("#descripcionSalida").css("display","block");
			$("#descripcionSalida").val('');
			$("#select-proveedor").css("display","none");
			$("#tabsalida").addClass("btn-cancel-modal");
			$("#tabsalida").removeClass("btn-success-modal");
			$("#tabentrada").addClass("btn-success-modal");
			$("#tabentrada").removeClass("btn-cancel-modal"); 
		}

		//var dev_height = window.innerHeight;//screen.height;
		//var parent_container_height = dev_height - 60;//
		//$(".tabCaja").height(parent_container_height - 220);

		console.log("$scope.valorDineroEnCaja",$scope.valorDineroEnCaja);
		setTimeout(function(){
			$("#cantidadDisponibleSalida").val($scope.valorDineroEnCaja);
			doProvedoresSalida();
		},500);



	};

	$scope.getHeightFormulario =function() {
		var height = $(window).height();
		var heightHeader = ($('.dinamicNavBar2').height()*100)/height;
		var heightButtons = ($('#corteCaja-aux').height()*100)/height;
		var heightFooter = ($('#tabCajaMenu').height()*100)/height;
		$scope.heightFormulario = (100-(heightHeader+heightButtons+heightFooter))+"vh";
		if (!$scope.$$phase) $scope.$apply();
	}

	//FIREBASE
	function guardarTransaccionFirebase(obj,corte){
		obj.idCorte=corte.id;
		var newKey = firebase.database().ref("Tiendas/"+idTienda).child('transaccion').push().key;
		firebase.database().ref("Tiendas/"+idTienda+"/transaccion/"+newKey).set(obj);
	}

	function obtenerCorteActual(callback,params){
		var cortesRef=firebase.database().ref("Tiendas/"+idTienda+"/corteCaja");
		cortesRef.orderByChild("procesoTerminado").equalTo("BAD").once("value",function(snapshot){
			var cortes=snapshot.val();

			var f=getFormatoFechaGuardar();


			if ( typeof cortes == "undefined" || cortes == null) {
				console.log("SIN CORTE A ACTUALIZAR");
				crearNuevoCorteCaja(f);
				obtenerCorteActual(callback,params);
				return;
			}

			var keys = Object.keys(cortes);

			for(var i=0;i<keys.length;i++){
				if( typeof cortes[keys[i]].fechaFin == "undefined" ||cortes[keys[i]].fechaFin== null){
					callback(params,cortes[keys[i]]);
					return;
				}
			}
			crearNuevoCorteCaja(f);
			obtenerCorteActual(callback,params);
		});
	}

	function getFormatoFechaGuardar(){
		var d=new Date();
		var t=d.getTime();
		var m=d.getMonth()+1;
		m = m < 10 ? "0" + m : m;
		var date=d.getDate() < 10 ? "0" + d.getDate() : d.getDate();
		return d.getFullYear()+"-"+m+"-"+date+" "+d.getHours()+":"+d.getMinutes()+":"+d.getSeconds();
	}

	//SALIDA
	$scope.tiposSalida=[
		"Seleccione",//
		"Devolucion",//1
		"Pago Proveedor",//2
		"Negocio",//3
		"Otros",//4
		"Condonación"//5
	];//catalogo

	var  salidaArray = {

		"Devolucion":1,//1
		"Pago Proveedor":2,//2
		"Negocio":3,//3
		"Otros":4,//4
		"Condonación":5//5
	};


	$scope.cantidadDisponibleSalida=0;
	$scope.cantidadSalida=0;
	$scope.tipoSalida="";
	$scope.descripcionSalida="";

	$scope.nombreDistribuidorSalida="";

	$scope.guardarSalidaCaja=function(){
		$('#toastConfirmarAgregarSalida').fadeOut();

		var cSalida = $("#cantidadSalida").val();
		var cDisponibleSalida = $("#cantidadDisponibleSalida").val();
		var descripcionSalida  = $("#descripcionSalida").val();
		descripcionSalida  = descripcionSalida.trim();
		var tSalida = $("#tipoSalida").text().trim();
		cSalida = parseFloat(cSalida);
		cDisponibleSalida = parseFloat(cDisponibleSalida);

		//TODO TOAST
		if(tSalida=="Pago Proveedor"){
			if($("#drop-proveedor li").length!=0){
				if(descripcionSalida==" "||descripcionSalida==""){
					toast("La descripción no puede ir en blanco",2000);
					return;
				}
			}
		}else{
			if(descripcionSalida==" "||descripcionSalida==""){
			 	toast("La descripción no puede ir en blanco",2000);
				return;
			}
		}
		if(cSalida == "" || descripcionSalida =="" || tSalida  == "" || tSalida=="Ver"){
			toast("Todos los campos son requeridos",2000);
			return;
		}
		if(cSalida <= 0){
			toast("La cantidad no puede ser menor o igual a cero",2000);

			//La cantidad no puede ser menor a cero
			return;
		}
		if(cSalida > cDisponibleSalida){
			toast("La cantidad de salida  no puede ser mayor al monto disponible",2000);
			//La cantidad no puede ser mayor a la disponible
			return;
		}

		var salida={
			tipo:2,//salida
			tipoPago:1,//efectivo
			idVenta:"-1",
			idCajero:"-1",//
			usuarioOrigen:idTienda,
			idProd:"-1",
			descripcion:descripcionSalida,
			subCat:"-1",
			fab:"-1",
			monto:cSalida,
			ganancia:0,
			estado:0
		}
		salida.tipoTransaccion = salidaArray[tSalida];
		salida.fecha=getFormatoFechaGuardar();

	//	obtenerCorteActual(guardarTransaccionFirebase,salida);

	var insertSalida = {};
	var newPostKey = firebase.database().ref().child("Tiendas/"+idTienda+"/transaccion/").push().key;
	insertSalida["Tiendas/"+idTienda+"/transaccion/"+newPostKey] = salida;
	firebase.database().ref().update(insertSalida);
	$('#toastSalidaCorrecta').fadeIn();
 	setTimeout(function(){
 		var nuevoValor=cDisponibleSalida-cSalida;
		$("#cantidadDisponibleSalida").val(nuevoValor.toFixed(2));

		$('#toastSalidaCorrecta').fadeOut();
		$("#cantidadSalida").val('');
	  $("#descripcionSalida").val('');
	  $("#tipoSalida").text('Ver');
	},2000);
	};

	//ENTRADA
	$scope.cantidadEntrada=0;
	$scope.descripcionEntrada="";

	$scope.validarEntradaCaja=function(){
		guardarCaja();
	};

	$scope.toastGuardarEntradaCaja = function(){
		var cEntrada = $("#cantidadEntrada").val();
		var descripcion = $("#descripcionEntrada").val();
		descripcion =descripcion.trim();

		if(descripcion==" "||descripcion==""){
		 	toast("La descripción no puede ir en blanco",2000);
			return;
		}
 		if(cEntrada == ""||descripcion == ""){
			//"Todos los campotoas son requeridos";
			toast("Todos los campos son requeridos",2000);
			return;
		}
		if(cEntrada <= 0){
			//La cantidad no puede ser menor a cero
			toast("La cantidad no puede ser menor o igual a cero",2000);
			return;
		}

		$("#cantEntrada").text(cEntrada)
		$('#toastConfirmarAgregarEntrada').fadeIn();
	}

	$scope.toastCerrarEntradaCaja = function(){
		$('#toastConfirmarAgregarEntrada').fadeOut();
	}
	$scope.guardarEntradaCaja=function(){
		$('#toastConfirmarAgregarEntrada').fadeOut();

		//TODO TOAST
		console.log("entrad",$scope.cantidadEntrada );
		console.log("salid",$scope.descripcionEntrada );
		var cEntrada = $("#cantidadEntrada").val();
		var descripcion = $("#descripcionEntrada").val();
		descripcion =descripcion.trim();

		if(descripcion==" "||descripcion==""){
		 	toast("La descripción no puede ir en blanco",2000);
			return;
		}
 		if(cEntrada == ""||descripcion == ""){
			//"Todos los campotoas son requeridos";
			toast("Todos los campos son requeridos",2000);
			return;
		}
		if(cEntrada <= 0){
			//La cantidad no puede ser menor a cero
			toast("La cantidad no puede ser menor a cero",2000);
			return;
		}

		var entrada={
			tipo:1,//entrada
			tipoTransaccion:6,//
			tipoPago:1,//efectivo
			idVenta:"-1",
			idCajero:"-1",//
			idUsuarioOrigen:infoService.idUsuarioOrigen,
			idProd:"-1",
			descripcion:descripcion,
			subCat:"-1",
			fab:"-1",
			monto:parseFloat(cEntrada),
			ganancia:0,
			estado:0
		}

		if($("#fondoInicial").prop("checked")){
			entrada.tipoTransaccion=3;
		}

		entrada.fecha = getFormatoFechaGuardar();
		var insertEntrada = {};
		var newPostKey = firebase.database().ref().child("Tiendas/"+idTienda+"/transaccion/").push().key;
		insertEntrada["Tiendas/"+idTienda+"/transaccion/"+newPostKey] = entrada;
		firebase.database().ref().update(insertEntrada);
		//obtenerCorteActual(guardarTransaccionFirebase,entrada);


		$('#toastEntradaCorrecta').fadeIn();
		setTimeout(function(){
			$('#toastEntradaCorrecta').fadeOut();
			$("#cantidadEntrada").val("");
			$("#descripcionEntrada").val("");
		},2000);



	};

	//LIMPIAR CAMPOS
	function limpiarCamposFormularioEntrada(){
		$scope.cantidadEntrada="";
		$scope.descripcionEntrada="";
	}

	function limpiarCamposFormularioSalida(){
		$scope.cantidadSalida="";
		$scope.descripcionSalida="";
		$scope.nombreDistribuidorSalida="";
		$scope.tipoSalida="";
		//TODO$scope.cantidadDisponibleSalida;
	}


	$scope.toastGuardarSalidaCaja = function(){

	 var cSalida = $("#cantidadSalida").val();
	 var cDisponibleSalida = $("#cantidadDisponibleSalida").val();
	 cSalida = parseFloat(cSalida);
	 cDisponibleSalida = parseFloat(cDisponibleSalida);
	 var descripcionSalida  = $("#descripcionSalida").val();
	 descripcionSalida=descripcionSalida.trim();
	 var tSalida = $("#tipoSalida").text().trim();

	 //TODO TOAST
	if(tSalida=="Pago Proveedor"){
		if($("#drop-proveedor li").length!=0){
			if(descripcionSalida==" "||descripcionSalida==""){
				toast("La descripción no puede ir en blanco",2000);
				return;
			}
		}
	}else{
		if(descripcionSalida==" "||descripcionSalida==""){
		 	toast("La descripción no puede ir en blanco",2000);
			return;
		}
	}

	 if(cSalida == "" || descripcionSalida =="" || tSalida  == "" || tSalida=="Ver"){
		 toast("Todos los campos son requeridos",2000);
		 return;
	 }
	 if(cSalida <= 0){
		 toast("La cantidad no puede ser menor a cero",2000);

		 //La cantidad no puede ser menor a cero
		 return;
	 }
	 if(cSalida > cDisponibleSalida){
		 toast("La cantidad de salida  no puede ser mayor al monto disponible",2000);
		 //La cantidad no puede ser mayor a la disponible
		 return;
	 }

		$("#cantSalida").text(cSalida)
		$('#toastConfirmarAgregarSalida').fadeIn();
	}

	$scope.toastCerrarSalidaCaja = function(){
		$('#toastConfirmarAgregarSalida').fadeOut();
	}

	/**
	* Funcion para confirmar imprimir ticket en corte de caja
	* @author oreyes
	* @since 01/06/2017
	*
	*/
	$scope.confirmPrintCorteTPV = function(corteCajaImpirmir)
	{
			if($rootScope.isTPV || printer.available || $rootScope.isTPVSmartPOS){
				$scope.corteCajaImpirmir = corteCajaImpirmir;
				$scope.$apply();
				console.log( $scope.corteCajaImpirmir );
				$('#confirmPrintCorte').modal("show");
			}
	};

	/**
	* Funcion para calcular el desglose de dinero correcto en caja.
	*
	* @author oreyes
	* @since 05/06/2017
	*
	*/
	$scope.calcularDineroCaja = function(totalCaja, totalTDC){
	  var dineroCaja = totalCaja - totalTDC;
	  return $filter('number')(dineroCaja,2);
  };

	$scope.imprimirCorte = function(){
			if($rootScope.isTPV){
					$scope.imprimirCorteTPV();
			}else if(printer.available){
					$scope.imprimirCorteBluetooth();
			}else if($rootScope.isTPVSmartPOS){
					$scope.imprimirCorteSmartPOS();
			}
	};

	/**
	* Funcion para imprimir ticket en corte de caja
	* @author orojas
	* @since 16/10/2019
	*
	*/
	$scope.imprimirCorteBluetooth = function(){
		$printService.imprimirCorteBluetooth($scope.corteCajaImpirmir, $rootScope.nombreMacario, idTienda, $scope.corteCajaImpirmir.valorDineroEnCaja, $scope.corteMostradoAux, $scope.arrayLectores).then(
			function () {
				$('#confirmPrintCorte').modal("hide");
			}
		).catch(function (error) {
			console.error("No fue posible conectar la impresora: " + error);
			$('#confirmPrintCorte').modal("hide");
		});
	};
	$scope.imprimirCorteSmartPOS = function(){
		$rootScope.modal_printingTPV();
		$printService.imprimirCorteSmartPOS($scope.corteCajaImpirmir, $rootScope.nombreMacario, idTienda, $scope.corteCajaImpirmir.valorDineroEnCaja, $scope.corteMostradoAux, $scope.arrayLectores).then(
			function () {
				$('#confirmPrintCorte').modal("hide");
				$rootScope.closeModal_printingTPV();
			}
		).catch(function (error) {
			console.error("No fue posible conectar la impresora: " + error);
			$('#confirmPrintCorte').modal("hide");
			$rootScope.closeModal_printingTPV(error);
		});
	};

	/**
	* Funcion para imprimir ticket en corte de caja
	* @author oreyes
	* @since 01/06/2017
	*
	*/
	$scope.imprimirCorteTPV = function()
	{
		var corteCajaImpirmir = $scope.corteCajaImpirmir;
		var lista = [];
		//if(showLinear && corteCajaImpirmir!=null && corteCajaImpirmir.getVentasTotalesDes().contains("sVM1")) {
		if(corteCajaImpirmir!=null)
		{
			lista.push("\n\n");
			lista.push("Align_Center");
			lista.push("CORTE DE CAJA \n");
			lista.push($rootScope.nombreMacario+"\n");
			lista.push("Id tienda: "+idTienda+"\n");
			lista.push("\n\n\n");
			lista.push("Align_Left");
			lista.push("DEL "+(corteCajaImpirmir.fechaInicio==null? corteCajaImpirmir.fechaFin : corteCajaImpirmir.fechaInicio)+"\nAL "+(corteCajaImpirmir.fechaFin==null? new Date(): corteCajaImpirmir.fechaFin)+"\n");//0
			lista.push("Align_Right");
			lista.push("\nGanancias: $ " + $filter('number')(corteCajaImpirmir.ganancia,2) +"\n"); //1
			lista.push("Align_Center");
			lista.push("\n** V E N T A S **\n");
			lista.push("Align_Right");
			lista.push("\nTotal de Ventas: $ "+ corteCajaImpirmir.categoria[0].total +"\n"); //2
			// efectivoClientes , tarjetaCreditoClientes , fiadoClientes
			lista.push("\nEfectivo: $ "+ corteCajaImpirmir.categoria[0].detalle[0].total); //3

			lista.push("\nVentas con tarjeta"); //3

			if(typeof $scope.corteMostradoAux['Ventas Totales'] != "undefined"){
				for (let index = 0; index < $scope.arrayLectores.length; index++) {
					var lector = $scope.arrayLectores[index];
					if(lector.id == 1 && $scope.corteMostradoAux["Ventas Totales"].detalle["Con tarjeta"]){
						lista.push("\n"+lector.nombre +": $ " + corteCajaImpirmir.categoria[0].detalle[1].total); //5
					}else if($scope.corteMostradoAux['Ventas Totales'].detalle["TjExt-"+lector.id]){
						lista.push("\n"+lector.nombre +": $ " + $scope.corteMostradoAux['Ventas Totales'].detalle["TjExt-"+lector.id]); //5
					}
				}
			}

			// lista.push("\nCon Tarjeta: $ " + corteCajaImpirmir.categoria[0].detalle[1].total); //5
			lista.push("\nFiado: $ "+ corteCajaImpirmir.categoria[0].detalle[2].total); //9
			lista.push("\nDevoluciones: $ " + corteCajaImpirmir.categoria[0].detalle[3].total+"\n"); //11



			lista.push("\n** CLIENTES ATENDIDOS **\n");

			lista.push("\nNo. Ventas Efectivo: " + (typeof $scope.corteMostradoAux['No. Totales'].detalle["No. Ventas Efectivo"] == "undefined" ? 0 : $scope.corteMostradoAux['No. Totales'].detalle["No. Ventas Efectivo"])); //3
			
			if(typeof $scope.corteMostradoAux['No. Totales'] != "undefined"){
				lista.push("\nNo. Ventas con tarjeta:"); //3
				for (let index = 0; index < $scope.arrayLectores.length; index++) {
					var lector = $scope.arrayLectores[index];
					if(lector.id == 1 && $scope.corteMostradoAux["No. Totales"].detalle["No. Ventas Tarjeta"]){
						lista.push("\n " + lector.nombre+": "+(typeof $scope.corteMostradoAux["No. Totales"].detalle["No. Ventas Tarjeta"]=="undefined"?0:$scope.corteMostradoAux["No. Totales"].detalle["No. Ventas Tarjeta"]));
					}else if($scope.corteMostradoAux['No. Totales'].detalle["TjExt-"+lector.id]){
						lista.push("\n " + lector.nombre+": "+$scope.corteMostradoAux['No. Totales'].detalle["TjExt-"+lector.id]);
					}
				}
			}


			lista.push("\n");
			lista.push("Align_Center");
			lista.push("\n** C A J A **\n"); //17
			lista.push("\n");
			lista.push("Align_Right");
			lista.push("Dinero en Caja: $ " + corteCajaImpirmir.valorDineroEnCaja +  "\n"); //12 19
			// lista.push("Dinero en Caja: $ "+ $scope.valorDineroEnCajaAux + "\n"); //12 19
			lista.push("\nFondo: $ " + corteCajaImpirmir.categoria[3].detalle[0].total); //13 20
			lista.push("\nVentas: $ "+ corteCajaImpirmir.categoria[0].detalle[0].total); //corteCajaImpirmir.categoria[3].detalle[1].total
			//lista.push("\nAbonos: $ " + corteCajaImpirmir.categoria[3].detalle[2].total); //15
			lista.push("\nTiempo Aire: $ " + corteCajaImpirmir.categoria[3].detalle[3].total); //16
			lista.push("\nPago de Servicios: $ "+ corteCajaImpirmir.categoria[3].detalle[4].total); //17
			lista.push("\nTarjetas Virtuales: $ " + ((!$scope.corteMostradoAux["Dinero en Caja"].detalle["Tarjetas Virtuales"]) ? "0" : $scope.corteMostradoAux["Dinero en Caja"].detalle["Tarjetas Virtuales"])); //corteCajaImpirmir.categoria[3].detalle[5].total
			lista.push("\nEntradas: $ " + corteCajaImpirmir.categoria[3].detalle[6].total); //19
			lista.push("\nSalidas: $ "+ corteCajaImpirmir.categoria[3].detalle[7].total); //20
			lista.push("\nProveedores: $ " + ((!$scope.corteMostradoAux["Dinero en Caja"].detalle["Pago a Proveedor"]) ? "0" : $scope.corteMostradoAux["Dinero en Caja"].detalle["Pago a Proveedor"] )); //corteCajaImpirmir.categoria[3].detalle[9].total
			lista.push("\nDevoluciones: "); //22
			lista.push("\n Efectivo: $ " + corteCajaImpirmir.categoria[3].detalle[10].total); //22
			lista.push("\n Fiado: $ " + corteCajaImpirmir.categoria[3].detalle[11	].total); //22
			lista.push("\nWi-Fi: $ " + corteCajaImpirmir.categoria[3].detalle[8].total); //23
			lista.push("\nSuper Multiplicador: $ " + corteCajaImpirmir.categoria[3].detalle[12].total); //24
			lista.push("\nGana Gol: $ " + corteCajaImpirmir.categoria[3].detalle[13].total); //25
			lista.push("\n***");
			lista.push("Align_Center");

			lista.push("\n\nV "+versionApp);

			//PluginPuertosTPV.imprimir(lista);
		}
		$('#confirmPrintCorte').modal("hide");
	};
});



function setTipo(id){
	var  salidaArray = [
		"",//
		"Devolucion",//1
		"Pago Proveedor",//2
		"Negocio",//3
		"Otros",//4
		"Condonación"//5
	];
	if(id == 2){
		$("#descripcionSalida").css("display","none");
		$("#select-proveedor").css("display","block");
	}else{
		$("#descripcionSalida").css("display","block");
		$("#select-proveedor").css("display","none");
		$("#descripcionSalida").val('');
	}
	$('#tipoSalida').text(salidaArray[id])

}

function doProvedoresSalida(){
	console.log("doProvedoresSalida");
	var provedoresRef = firebase.database().ref("Tiendas/" + idTienda + "/proveedores");
	provedoresRef.once("value", function(snapshot) {
			var provedores = snapshot.val();
			var keys = Object.keys(snapshot.val());
			var nombres = [];
			var containerProvedores = document.getElementById('drop-proveedor');
			if (keys.length > 0) {
 				for (var i = 0; i < keys.length; i++) {
					console.log("proveedores",provedores[keys[i]]);
					var liElement = document.createElement('li');
					liElement.setAttribute("class","");
					liElement.setAttribute("data-status",i);
					liElement.setAttribute("onclick","setDescripcionProvedor('"+provedores[keys[i]].nombre+"')");
					liElement.innerHTML = provedores[keys[i]].nombre;
			 		containerProvedores.appendChild(liElement);
				}
			}
		});
}

function  setDescripcionProvedor(nombreProvedor){
 				$("#descripcionSalida").val('Pago a proveedor: '+nombreProvedor);
				$("#tipoProveedor").text(nombreProvedor);
}

function add_distributor(){

	var nombre=$("#new_distribudor").val();
	nombre=nombre.trim();

	if(nombre!= "" && nombre!= " "){

		var newKey = firebase.database().ref("Tiendas/"+idTienda).child('proveedores').push().key;
		firebase.database().ref("Tiendas/"+idTienda+"/proveedores/"+newKey).set({nombre:nombre});

		//$scope.selec_distributor.push({id:newKey,nombre:nombre});
		var containerProvedores = document.getElementById('drop-proveedor');
		var liElement = document.createElement('li');
		liElement.setAttribute("class","");
		liElement.setAttribute("data-status",i);
		liElement.setAttribute("onclick","setDescripcionProvedor('"+nombre+"')");
		liElement.innerHTML = nombre;
		containerProvedores.appendChild(liElement);

		$("#modal-distributdor").modal('hide');
	}else{
		 toast("El nombre es obligatorio",2000);
		 return;
	}
}
