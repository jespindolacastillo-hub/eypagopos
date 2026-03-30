app.controller('actividadController', function($scope, $location, $rootScope){

   //onBackPressed
	$rootScope.backHeader=function(){
		window.location = "#mi-negocio-mosaico";
	}

	$rootScope.direccion = $location.path();
    $rootScope.$apply();
	$scope.ArrayDataActividades = [];
	$scope.viewContentEnvio = true;
	$scope.viewEnvioCorreo = true;
	$scope.viewEnvioTelefono = false;
	$scope.idReenvioComprobante = "";

	/**
	 * Habilita la rotación únicamente en dispositivos ios.
	 * Return true para habilitar o Return false para deshabilitar.
	 */
	window.shouldRotateToOrientation = function(degrees) {
 		return true;
	};
    $scope.downloadSalesInventory(true);
	///////
	//Actividad
	//////
	$scope.paymentType={
		1:"EFECTIVO",
		2:"TARJETA CREDITO",
		3:"TARJETA DEBITO",
		4:"MOVIL",
		5:"FIADO",
		6:"BOLSA",
		7:"PENDIENTE",
		8:"PANGO"
	};
	$scope.infoActividad=function(){
		$("#general-container_negocio_panel-body").unbind();

		/*$("#masActividad").prop("disabled",true);*/
		$("#masActividad").html("Cargando ...");
		$("#masActividad").show();
		var elementos=$("ul#thelist").children("li.list");
		var cantidad=elementos.length;
		var id;
		if(cantidad==0){
			id=1;
		}else{
			id=$("ul#thelist li.list").last().prop("id").substring(5);
			var t=$("#list-"+id).data("tiempo");
			id="fecha<='"+t+"'";
		}
		var sql="SELECT id, total,comision, fecha AS tiempo, DATE(fecha) AS fecha, STRFTIME('%H:%M',fecha) AS hora, tipoPago, TRIM(idDevice) as idDevice, TRIM(nombreDevice) as nombreDevice ";
		sql+=" FROM tb_salidas_ventas_vm WHERE "+id+" group by fecha ORDER BY  id DESC, fecha DESC, hora DESC LIMIT 10";
		console.log("SQL ACTIVIDAD",sql);
		// sql+=" FROM ticket WHERE "+id+" ORDER BY fecha DESC, hora DESC, id DESC LIMIT 10";
		$.get("includes/mi-negocio/actividad.html",function(htmlOriginal){
			dbSql.makeInDB(
				sql,
				[],
				function(tx, rs) {
					contadorReenvio = 0;
					for (var i = 0; i < rs.rows.length; i++) {
						var html=""+htmlOriginal;
						var dateVenta =new Date(rs.rows.item(i).tiempo);
						keyFBReenvio = parseInt(rs.rows.item(i).id)+"-"+dateVenta.getTime();
						console.log("keyFBReenvio",keyFBReenvio);

						$.each(rs.rows.item(i),function(key,value){
							//console.log('lmonroy key ',key);
							//console.log('lmonroy value ',value);
							//console.log('lmonroy id ',rs.rows.item(i).id);
							var regExp=new RegExp("{"+key+"}","g");
							if(key=="id"){
								value=parseInt(rs.rows.item(i).id);
							}
							if(key=="tipoPago"){
								value=$scope.paymentType[parseInt(value)];
							}
							if(key=="total"){
								value=parseFloat(value).toFixed(2);
							}
							html=html.replace(regExp,value);
							html = html.replace('{proyect}',$rootScope.proyect);
						});
						if(dateVenta >= new Date("2017","04","15"))
						{
							html = html.replace('{reenvio_disabled}',"btn");
							html = html.replace('{idReenvio}',keyFBReenvio);
							var tipoReenvio = 0;
							if(rs.rows.item(i).tipoPago == 1 || rs.rows.item(i).tipoPago == 5)
							{
								tipoReenvio = 3;
							}
							if(rs.rows.item(i).tipoPago == 2 || rs.rows.item(i).tipoPago == 3)
							{
								tipoReenvio = 1;
							}

							html = html.replace('{tipoReenvio}',tipoReenvio);
						}
						else
						{
							html = html.replace('{reenvio_disabled}',"hidden");
						}
						if($("#list-"+parseInt(rs.rows.item(i).id)).length==0){
							$("#thelist").append(html);
						}

					}
					console.log('html ',html);
					$("#thelist").append('');
					$("#masActividad").hide();
					if(rs.rows.length<10){
						$("#masActividad").show();
						$("#masActividad").html("No hay m&aacute;s operaciones para mostrar");
					}else{
						$("#general-container_negocio_panel-body").scroll($scope.infoActividad);
					}

					$('.reenvioCom').unbind("click");
					$('.reenvioCom').bind("click", function() {
						$scope.idReenvioComprobante = $(this).attr("data-idVenta");
						$scope.tipoReenvioComprobante = $(this).attr("data-tipoReenvio");
						$("#modal-comprobante").modal("show");
						$scope.enviarComprobanteServicios();
						if($scope.tipoReenvioComprobante == 1)
							$scope.changeEnvioCorreo();
						$scope.$apply();
					});

					$('.verDetalle').unbind("click");
					$('.verDetalle').bind("click", function() {
						var id = $(this).attr('data-id');
						var comision = $(this).attr('data-comision');
						var tiempo = $(this).attr('data-tiempo');
						console.log("resp EL ID es: ", id);
						var dateVenta =new Date(tiempo);
						var keyFBReenvio = id+"-"+dateVenta.getTime();
						console.log("keyFBReenvio",keyFBReenvio);
						$(".verDetalle").removeClass("fa-minus-circle");
						$(".verDetalle").addClass("fa-plus-circle");
						if($("#detalle"+id).css("display")=="block"){
							$(".detalle-actividad").hide();
							return;
						}
						$("#verDetalle"+id).removeClass("fa-plus-circle");
						$("#verDetalle"+id).addClass("fa-minus-circle");
						$(".detalle-actividad").hide();
						$("#detalle"+id).empty();

						var sql="SELECT id,nombre,sum(piezas) AS piezas, PrecioVenta,sum(total) AS total,descuento,idOdp,totalComisionTarjeta, idProd as idProducto, codigoBarras FROM (SELECT inv.id,det.nombre, CASE WHEN inv.isAgranel == 'true' THEN sum(det.cantidad/1000) ELSE sum(det.cantidad) END as piezas, (det.PrecioVenta-(det.descuento/det.cantidad)) as PrecioVenta, sum(det.total) as total,'' as descuento,'' as idOdp,'' as totalComisionTarjeta, det.idProd, inv.codigoBarras FROM tb_salidas_detalle_ventas_vm det LEFT JOIN tb_inventario inv on det.idProd = cast(inv.id as text) WHERE det.idVenta = ? GROUP BY det.nombre,inv.isAgranel,det.PrecioVenta,det.descuento,inv.id,det.idOdp) AS aux GROUP BY nombre,PrecioVenta";

						console.log("actividad query",sql);
						$.get("includes/mi-negocio/detalle-actividad.html",function(htmlOriginal){
							dbSql.makeInDB(
								sql,
								[String(id)],
								function(tx, rs) {
									console.log("rsActividad=>", rs);
									$("#detalle"+id).html("");
									for (var i = 0; i < rs.rows.length; i++) {
										var html=""+htmlOriginal;
										var objectDescuento = {};

										if(rs.rows.item(i).nombre !== "DESCUENTO"){
											$.each(rs.rows.item(i),function(key,value){
												if(key=="piezas"){
													if(rs.rows.item(i).piezas==1){
														if(rs.rows.item(i).piezas*rs.rows.item(i).PrecioVenta!=rs.rows.item(i).total){
															value=rs.rows.item(i).total/rs.rows.item(i).PrecioVenta;
														}
													}
												}
												if(rs.rows.item(i).totalComisionTarjeta > 0 && key == "total"){
													value = Math.round((rs.rows.item(i).totalComisionTarjeta)*100)/100;
												}
												else if (rs.rows.item(i).totalComisionTarjeta > 0 && key == "PrecioVenta") {
													value = Math.round((rs.rows.item(i).totalComisionTarjeta/rs.rows.item(i).piezas)*100)/100;
												}
												var regExp=new RegExp("{"+key+"}","g");

												html=html.replace(regExp,value);
											});
											if(dateVenta >= new Date("2017","04","15") && (rs.rows.item(i).idProducto == "-2" || rs.rows.item(i).idProducto.substring(0,3) == "989"))
											{
												html=html.replace("{reenvio_disabled}","btn");
												html=html.replace("{idReenvio}",keyFBReenvio);
											}
											else
												html=html.replace("{reenvio_disabled}","hidden");

											if(rs.rows.item(i).codigoBarras == null)
												html=html.replace("{verCodigoBarras}","none");
											else
												html=html.replace("{verCodigoBarras}","block");

											$("#detalle"+id).append(html);
										}else if(rs.rows.item(i).descuento>0){
											var htmlDescuento = "<div class='row'>"+
												"<div class='container'>"+
												"	<div class='col-xs-6'>"+
												"		<ul class='list-inline'>"+
												"			<li><i class='bullet fa fa-circle' style='color:#0C2340;'></i></li>"+
												"			<li>"+rs.rows.item(i).nombre+"</li>"+
												"		</ul>"+
													"</div>"+
													"<div class='col-xs-3'>"+
													"</div>"+
													"<div class='col-xs-3'>"+
														"<strong style='color:#717175; font-size: 20px;'>$"+rs.rows.item(i).descuento+"</strong>"+
													"</div>"+
												"</div>"+
											"</div>"+
											"<br/>";
											//console.log("=>","htmlDescuento",htmlDescuento);
											$("#detalle"+parseInt(id)).append(htmlDescuento);
										}
									}
									if(comision > 0)
									{
										html='<div class="row">'+
											'<div class="container">'+
												'<div class="col-xs-6">'+
													'<ul class="list-inline">'+
														'<li Style="float:left"><i class="bullet fa fa-circle" style="color:#0C2340;"></i></li>'+
														'<li Style="display:table">COMISION</li>'+
													'</ul>'+
												'</div>'+
												'<div class="col-xs-2">'+
												'</div>'+
												'<div class="col-xs-4 text-center">'+
													'<strong style="color:#717175; font-size: 20px;">$'+(Math.round(comision*100)/100)+'</strong><br>'+
												'</div>'+
											'</div>'+
											'<hr class="linea-tenua">'+
										'</div>'+
										'<br/>';
										$("#detalle"+id).append(html);
									}
									$('.reenvioPagoServicio').unbind("click");
									$('.reenvioPagoServicio').bind("click", function() {
										console.log("entra reenvio");
										$scope.idReenvioComprobante = $(this).attr("data-idVenta");
										$scope.nombreReenvioComprobante = $(this).attr("data-nombre");
										$scope.tipoReenvioComprobante =2;
										$scope.enviarComprobanteServicios();
										$("#modal-comprobante").modal("show");
										$scope.$apply();
									});
								},
								function(tx, err) {
									alert("Error interno select: "+err);
								}
							);
						});
						$("#detalle"+id).show();
					});

				},
				function(tx, err) {
					console.log("error interno ",err);

					alert("Error interno select: "+err);
					$("#masActividad").hide();
					$("#general-container_negocio_panel-body").scroll($scope.infoActividad);
				}
			);
		});
	};

	function negocioReady(){

		dev_width = screen.width;
		dev_height = screen.height;
		var parent_container_height = dev_height - 80;
		$(".general-container").height(parent_container_height);
		$(".general-container").css("overflow", "scroll");
        window.addEventListener("orientationchange", function orientationChange(e) {
         	var orientation = "portrait";

         	if(window.orientation == -90 || window.orientation == 90){
	        	orientation = "landscape";
         	}

		 	$(".general-container").height(dev_height - 80);

     	}, true);



     	console.log("MI NEGOCIO READY");
     	var configJSON = {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label:"",
                    data: [],
                    borderColor : "rgba(43, 94, 175,.4)",
            		backgroundColor : "rgba(43, 94, 175,.4)",
            		pointBorderColor : "rgba(43, 94, 175,1)",
					pointBackgroundColor : "rgba(43, 94, 175,1)"
                }]
            },
            options: {
            	legend:{
            		display:false
            	},
            	title:{
            		position:"bottom"
            	},
            	defaultFontSize: 10,
                responsive: true,

                tooltips: {
                    mode: 'label',
                    callbacks: {
                    }
                },
                hover: {
                    mode: 'dataset'
                },
                scales:{
                	xAxes:[
                		{
                			gridLines:{
                				linwWidth:0//Oculta grid
                			},
                			ticks:{
                				maxRotation:0,
                				minRotation:0,
                				padding:5,
                				fontSize:10
                			}
                		}
                	],
                	yAxes:[
	                	{
	                		ticks:{
	                			beginAtZero:true,
	                			padding:5,
                				fontSize:10
	                		}
	                	}
                	]
                }
            }
        };
        var configStr=JSON.stringify(configJSON);

		console.log("inicializando graficas");
        setTimeout(function(){
        	$.each($scope.configGraficas,function(key,value){
	        	$scope.configGraficas[key]=$.extend({}, JSON.parse(configStr));
	        	console.log("key",key);
	        	console.log("$scope.configGraficas",$scope.configGraficas[key]);
	        	if(key=="ingresos"||key=="ticketPromedio"){
	        		$scope.configGraficas[key].options.scales.yAxes[0].ticks.userCallback=function(tick) {
			        	return "$"+tick.toString();
			        };
				}
	        	var ctx = document.getElementById("grafica-"+key).getContext("2d");
	            window[key] = new Chart(ctx, $scope.configGraficas[key]);
	        });
     		$scope.infoMiNegocio("hoy");
     	},500);
     	setTimeout(function(){
     		$scope.infoActividad(false);
     		$("#general-container_negocio_panel-body").scroll($scope.infoActividad);
     	},1000);
     	setTimeout(function(){
     		$scope.resumenBE(false);
     		$('#fechaCuenta').change(function(){
     			$("#lista_edoCuenta").empty();
     			$("#masCuenta").prop("disabled",true);
				$("#masCuenta").html("<i class='fa fa-spinner' aria-hidden='true'></i> Cargando ...");
				setTimeout(function(){
					$scope.resumenBE(false);
				}, 100);
     		});
     	},2000);

     	/*$('.input-daterange input').each(function() {
		    $(this).datepicker({language:"es"});
		});*/


		$("#masCuenta").click(function(){
			if(!$("#masCuenta").prop("disabled")){
				$("#masCuenta").prop("disabled",true);
				$("#masCuenta").html("<i class='fa fa-spinner' aria-hidden='true'></i> Cargando ...");
				setTimeout(function(){
					$scope.resumenBE(true);
				}, 100);
			}
		});
	}

	document.addEventListener("deviceready", negocioReady, false);

	$rootScope.direccion = $location.path();

	$scope.seccion = 'reportes';
	$scope.opcion = 'registrados';

	$scope.modalNuevoUsuario = function() {
		$('#nuevo-usuario-modal').modal('show');
	}

	$scope.cerrarModalNuevo = function() {
		$('#nuevo-usuario-modal').modal('hide');
	}

	$scope.modalDetalle = function() {
		$('#modal-detalle').modal('show');
	}

	$scope.modalDetalleClose = function() {
		$('#modal-detalle').modal('hide');
	}

	$scope.detalle = function() {
		$location.path("/mi-negocio-detalle");
	}

	$scope.salesHistoryReport = function() {
		$location.path("/mi-negocio-detalle-history");
	}

	$scope.salesReporteTA = function() {
		$location.path("/mi-negocio-repTA");
        navigator.vibrate(50);
	}

	$scope.salesReporteBE = function() {
		$location.path("/mi-negocio-repBE");
        navigator.vibrate(50);
	}

	$scope.cargarDatePicker = function() {
		$('#fecha3').datepicker({
			format: "dd/mm/yyyy",
	    	language: "es"
		});
		$('#fecha4').datepicker({
			format: "dd/mm/yyyy",
	    	language: "es"
		});
	}

	$scope.validarDatosComprobante = function(){
		var validaEnvio = true;
		if($scope.viewContentEnvio)
		{
			$scope.correoEnvio = $('#correoEnvio').val();
			$scope.telefonoEnvio = $('#telefonoEnvio').val();
			$scope.telefonoEnvio = $scope.telefonoEnvio;

			if($scope.viewEnvioCorreo && $scope.correoEnvio == "")
			{
				console.log("entro correo vacio");
				validaEnvio = false;
			}
			if($scope.viewEnvioCorreo && !$rootScope.validateEmail($scope.correoEnvio))
			{
				console.log("entro valida correo");
				validaEnvio = false;
			}
			if($scope.viewEnvioTelefono && String($scope.telefonoEnvio) == "")
			{
				console.log("entro telefono vacio");
				validaEnvio = false;
			}
			if($scope.viewEnvioTelefono && $rootScope.numberValidate($scope.telefonoEnvio,true,true))
			{
				console.log("entro validador numero");
				validaEnvio = false;
			}
			if($scope.viewEnvioTelefono &&$scope.telefonoEnvio.length != 10)
			{
				console.log("entro tamaño telefono");
				validaEnvio = false;
			}
			if(validaEnvio){
				$('#modal-comprobante').modal('hide');
				$scope.enviarComprobanteCompra();
			}
			else
			{
				$rootScope.warningMessage("<br> Ingrese sus datos de envio correctamente.");
			}
		}
		else{
			$('#modal-comprobante').modal('hide');
			$scope.cancelarComprobanteServicios();
		}

	};

	$scope.enviarComprobanteServicios = function()
	{
		$scope.viewContentEnvio = true;
		$scope.viewEnvioCorreo = true;
		$scope.viewEnvioTelefono = false;
		$scope.correoEnvio = "";
		$scope.telefonoEnvio = "";

	}

	$scope.cancelarComprobanteServicios = function()
	{
		$scope.viewContentEnvio = true;
		$scope.viewEnvioCorreo = true;
		$scope.viewEnvioTelefono = false;
	}

	$scope.cancelarReenvio = function()
	{
		$('#modalLoading').modal('hide');
		$('#modal-comprobante').modal('hide');
		$scope.cancelarComprobanteServicios();
	}

	$scope.changeEnvioCorreo = function()
	{
		$scope.viewEnvioCorreo = true;
		$scope.viewEnvioTelefono = false;
		$scope.telefonoEnvio = "";
		$scope.correoEnvio = "";

	}
	$scope.changeEnvioTelefono = function()
	{
		$scope.viewEnvioCorreo = false;
		$scope.viewEnvioTelefono = true;
		$scope.telefonoEnvio = "";
		$scope.correoEnvio = "";
	}

	$scope.enviarComprobanteCompra = function()
	{
		$( ".download_text" ).html( "Enviando comprobante..." );
        $('#modalLoading').modal('show');
		console.log($scope.idReenvioComprobante);
		var functionGetInfoReenvio = function(tx,rs)
		{
			var reenvioComprobante = [];

			if(rs.rows.length > 0){
				for (j = 0; j < rs.rows.length; j++) {
					reenvioComprobante.push(rs.rows.item(j));
				}
				$scope.generarReenvioComprobante(reenvioComprobante);
			}
			else{
				var refReenvio = firebase.database().ref("Tiendas/"+idTienda+"/reenvioComprobante/"+$scope.idReenvioComprobante);
				refReenvio.once("value",function(snapshot){
					console.log("Reenvio",snapshot.val());
					reenvioComprobante = snapshot.val();
					if(reenvioComprobante.length > 0)
					{
						$scope.generarReenvioComprobante(reenvioComprobante);
					}
					else
					{
						$rootScope.warningMessage("No se encontro información del comprobante");
						$('#modalLoading').modal('hide');
					}
				});
			}
		}
		dbSql.makeInDB('SELECT * FROM tb_reenvio_comprobante where idVenta = ?',[$scope.idReenvioComprobante],functionGetInfoReenvio,function(){console.log("Error al consultar informacion del reenvio comprobante");});
	 $('#correoEnvio').val('');
	 $('#telefonoEnvio').val('');
}

	$scope.generarReenvioComprobante = function(dataReenvio)
	{
		if($scope.viewEnvioCorreo)
		{
			tipoServicio = 1;
			referencia = $scope.correoEnvio;
		}
		if($scope.viewEnvioTelefono)
		{
			tipoServicio = 2;
			referencia = $scope.telefonoEnvio;
		}
		$.each(dataReenvio,function(index,value){
			infoReenvio = JSON.parse(value.data);
			if($scope.tipoReenvioComprobante == value.tipo)
			{
				if(value.tipo == 2 && $scope.nombreReenvioComprobante.indexOf(infoReenvio.servicio) == -1)
				{
					return true;
				}
				data = {
					'tipoEnvio'		:	tipoServicio,
					'fechaEnvio'	:	$scope.formatDate(new Date(value.fecha),"yyyy-mm-dd hh:mm:ss"),
					'status'		:	1,
					'info'			:	value.data,
					'referencia'	:	referencia,
					'idTienda'		:	String(idTienda),
					'movilId'		:	infoService.idUsuarioOrigen,
				};
				switch(value.tipo)
				{
					case 1:
							data.modulo = 'Ventas Modelorama TC';
							  data.claveFormato = 'QPayModelo';

							break;
					case 2:
							data.modulo = 'ServiciosModelo';
							if($scope.viewEnvioCorreo)
								data.claveFormato = 'ServiciosModelo';
							else if($scope.viewEnvioTelefono)
								data.claveFormato = '5';

							break;
					case 3:
							data.modulo = 'Ventas Modelorama';
							if($scope.viewEnvioCorreo)
								data.claveFormato = 'TicketModelo';
							else if($scope.viewEnvioTelefono)
								data.claveFormato = '6';
							break;
				}

				console.log("Objeto Envio:",data);
				var newKeyReenvio = firebase.database().ref("envioMensajeria").push().key;
				firebase.database().ref("envioMensajeria/"+newKeyReenvio).set(data);
			}
		});
		$('#modalLoading').modal('hide');
		$scope.exitoShow("En un momento enviaremos un comprobante de pago");
		$scope.cancelarComprobanteServicios();
	}

	$scope.formatDate = function(date, format){
        var fechaFormateada = "No se encontró formato";
        var anio = date.getFullYear();
        var mes = date.getMonth() + 1;
        if(mes<10){
            mes = "0" + mes;
        }
        var dia = date.getDate();
        if(dia<10){
            dia = "0" + dia;
        }
        var hora = date.getHours();
        if(hora<10){
            hora = "0" + hora;
        }
        var minutos = date.getMinutes();
        if(minutos<10){
            minutos = "0" + minutos;
        }
        var segundos = date.getSeconds();
        if(segundos<10){
            segundos = "0" + segundos;
        }
        var milisegundos;

        //Agregar cualquier formato
        switch(format){
            case "yyyy/mm/dd":{
                fechaFormateada = anio + "/" + mes + "/" + dia;
                break;
            }
            case "yyyy-mm-dd":{
                fechaFormateada = anio + "-" + mes + "-" + dia;
                break;
            }
            case "yyyy-mm-dd hh:mm:ss":{
                fechaFormateada = anio + "-" + mes + "-" + dia + " " + hora + ":" + minutos + ":" + segundos;
                break;
            }
        }

        return fechaFormateada;
    };

	$scope.exitoShow = function(msg){
		$(".text_exito").html(msg);
		$(".div_exitoVenta").slideDown( "slow" );
		setTimeout(function(){
			$(".div_exitoVenta").slideUp( "slow" );
		}, 2000);
	};

});
