app.controller('minegocioController', function($scope, $location, $rootScope,DatecsPrinter,$printService,$q){

	$rootScope.backHeader=function(){
		window.location = "#mi-negocio-mosaico";
	}

	/**
	 * Habilita la rotación únicamente en dispositivos ios.
	 * Return true para habilitar o Return false para deshabilitar.
	 */
	window.shouldRotateToOrientation = function(degrees) {
 		return true;
	};

	//Hide Sidebar
	$(".sidebar-right").removeClass("sidebar-open");

	/////////////
	//Reporte de Bolsa Electronica.
	////////////
	/**
	* Función mostrar error
	**/

	function setDateZero(date){
		return date < 10 ? '0' + date : date;
	}
	
	//if ($location.path() === '/mi-negocio-mosaico') {
	//	$scope.downloadSalesInventory(true);
	//}

	//$scope.syncSalesInventory();

	// $scope.detalleBE = Array();


// // verDetalleBolsaElectronica

// 	$scope.verDetalleBolsa = function(id){
// 		$(".verDetalleBolsaElectronica").removeClass("fa-minus-circle");
// 		$(".verDetalleBolsaElectronica").addClass("fa-plus-circle");
// 		if($("#detalle-bolsaElectronica"+id).css("display")=="block"){
// 			$(".detalle-bolsaElectronica").hide();
// 			return;
// 		}
// 		$("#verDetalleBolsaElectronica"+id).removeClass("fa-plus-circle");
// 		$("#verDetalleBolsaElectronica"+id).addClass("fa-minus-circle");
// 		$(".detalle-bolsaElectronica").hide();
// 		$("#detalle-bolsaElectronica"+id).show();
// 	}

	//Variable donde se almacenan los movimientos de bolsa de red
	$scope.movimientoBolsaRed = [];
	$scope.proccessResumenBE = false;
	$scope.resumenBE = function (more){
		if(!$scope.proccessResumenBE){
			$scope.proccessResumenBE = true;
			if(typeof $rootScope.tipoConsultaBolsa=="undefined"||$rootScope.tipoConsultaBolsa==null){
				$rootScope.tipoConsultaBolsa=1;//TODO
			}
			
			var f_start=new Date();
			var f_end=new Date();
			if(more){
				var fecha=$("ul#lista_edoCuenta_html").data("fecha");
				f_start=new Date(fecha);
				f_end=new Date(fecha);
	
				f_start.setDate(f_start.getDate() - 1);
				f_end.setDate(f_end.getDate() - 1);
			}else{
				if($("#fechaCuenta").val()!="" && $("#fechaCuenta").val()!= null){
					var fecha = $("#fechaCuenta").val().split('/');
					f_start=new Date(fecha[1] + '/' + fecha[0] + '/' + fecha[2]);
					f_end=new Date(fecha[1] + '/' + fecha[0] + '/' + fecha[2]);
	
					console.log(f_start, f_end);
	
					// f_start.setDate(f_start.getDate()+1);
					// f_end.setDate(f_end.getDate()+1);
				}
			}
			
			console.log("f_start",f_start);
			console.log("f_start",typeof f_start);
			$("ul#lista_edoCuenta_html").data("fecha",f_start.toString());
	
			console.log("resumenBE inicio",f_start);
			console.log("resumenBE fin",f_end);
	
			//console.log("resumenBE");
			var failFunction = function(msg){
				if(msg)
					$scope.messageShow(msg);
				//$scope.loadTableReport();
				$("#masCuenta").prop("disabled",false);
				$("#masCuenta").html("<i class='fa fa-plus-circle' aria-hidden='true'></i> MOSTRAR DIA ANTERIOR");
				$scope.proccessResumenBE = false;
			};

			var functionParam = function(param){
				// if(param != null ){
				var checksum = getChecksum();
				var xml = "<?xml version='1.0' encoding='UTF-8' ?>"+
							"<rep_mov_be type=\"BDR\" idTransSwitch=\""+generateIdTransaction(infoService.idUsuarioOrigen)+"\" idUsuarioOrigen=\""+infoService.idUsuarioOrigen+"\" aliasUsuarioOrigen=\""+infoService.alias+"\"  idTiendaVM=\""+idTienda+"\" >"+
							"<tipo>"+$rootScope.tipoConsultaBolsa+"</tipo>"+
							"<fecha_inicial>"+setDateZero(f_start.getDate())+"/"+setDateZero(f_start.getMonth()+1)+"/"+setDateZero(f_start.getFullYear())+"</fecha_inicial>"+
							"<fecha_final>"+setDateZero(f_end.getDate())+"/"+setDateZero(f_end.getMonth()+1)+"/"+setDateZero(f_end.getFullYear())+"</fecha_final>"+
						"</rep_mov_be>";
				var cont = {
					"tienda":parseInt(infoService.idTienda),
					"msg":xml
				};
				var infoObject = {};
					infoObject.param = param;
					infoObject.checksum = checksum;
					infoObject.failFunction = failFunction;
	
				console.log("resumenBE cont",cont);
				var fSuccess = function(contEncripter, info){
	
	
					var requestTA = {"request":
										{
												"param" : info.param,
												"cont" : contEncripter,
												"checksum": info.checksum,
												"@xmlns":"http://xml.netbeans.org/schema/entryAppD00TranslSchema"
											}
								};
	
					console.log("resumenBE requestTA",requestTA);
					//$("#lista_edoCuenta").append(requestTA);
	
					var successReportTA = function(respService){
						//console.log("respService",respService);
	
						//$("#lista_edoCuenta").append(respService);
						var x2js = new X2JS();
						var objService = JSON.parse(x2js.xml_str2json(respService).response);//JSON.parse(JSON.stringify(x2js.xml_str2json(new XMLSerializer().serializeToString(resp))));
						//console.log("objService",objService, infoService.key);
						if(objService.response.error && objService.response.error != "false"){
							alert("¡Error "+objService.response.idError+"! "+objService.response.descripcionError);
						}else{
							var fSuccessD = function(respMsgDese, infoD){
	
								var respXml = respMsgDese;
								//console.log("respXml",respXml);
								var registroResp = x2js.xml_str2json(respXml).response;
								if(registroResp.Approved == "false"){
									alert("¡Error! "+descripcionError);
								}else{
									var arrayRows = null;
									if(Array.isArray(registroResp.movimiento))
										var arrayRows = registroResp.movimiento;
									else
										var arrayRows = new Array(registroResp.movimiento);
	
									console.log("resumenBE res",arrayRows);
	
									if(!more){
										$("#lista_edoCuenta_html").empty();
									}
									$.get("includes/mi-negocio/movimiento_bolsa.html",function(htmlOriginal){
										//console.log(htmlOriginal);
										var i=0;
										var contadorAux=0;
	
	
										$.each(arrayRows.reverse(),function(){
											try{
	
												if(typeof this.referencia!="undefined"&&this.referencia!=null){
													this.nombre+=" "+this.referencia;
												}
	
												var html=""+htmlOriginal;
												var aux=this.fecha.split(" ");
												this.id=i;
												this.fecha=aux[0];
												this.hora=aux[1].substring(0,5);
												this.monto=Math.round(parseFloat(this.monto) * 100) / 100;
												if(this.monto<0){
													this.monto*=-1;
													this.clase="red";
													this.monto="-$"+this.monto;
												}else{
													this.clase="green";
													this.monto="+$"+this.monto;
												}
												this.saldoAnterior=Math.round(parseFloat(this.saldoAnterior) * 100) / 100;
												this.saldoNuevo=Math.round(parseFloat(this.saldoNuevo) * 100) / 100;
	
												if(this.nombre=="Consulta Saldo Administrativa Bolsa"){
													this.display="style='display:none;'";
												}else{
													this.display="";
													contadorAux++;
												}
												console.log("resumenBE obj",this);
												$.each(this,function(key,value){
													var regExp=new RegExp("{"+key+"}","g");
													html=html.replace(regExp,value);
													html = html.replace('{proyect}',$rootScope.proyect);
												});
												$("#lista_edoCuenta_html").append(html);
											}catch(err){}
											i++;
										});
										if(contadorAux==0){
											$("#lista_edoCuenta_html").append("<li class='lista-interna' style='background-color:#D8D9DD;'><i class='fa fa-exclamation-circle' aria-hidden='true'></i> No hay movimientos para el dia <b>"+f_start.getDate()+"/"+(parseInt(f_start.getMonth())+1)+"/"+f_start.getFullYear()+"</b></li>");
										}
									});
	
								}
	
							}//Fin fSuccessD
	
							var infoObjectD = {};
							desencriptarThread(objService.response.msg,fSuccessD, info.failFunction, infoObjectD, objService.response.checksum, infoService.key);
	
	
						}//Fin else
						$("#masCuenta").prop("disabled",false);
						$("#masCuenta").html("<i class='fa fa-plus-circle' aria-hidden='true'></i> MOSTRAR DIA ANTERIOR");
						$scope.proccessResumenBE = false;
					};//Fin successReportTA
	
					servicioPOST("transaccion","request="+JSON.stringify(requestTA),successReportTA,failFunction,"Movimientos de Bolsa");
	
				}//Fin fsuccess
				encriptarThread(JSON.stringify(cont),fSuccess, failFunction, infoObject, checksum, infoService.key);
	
			}//fin functionparam
			getNewParamServiceThread(failFunction, functionParam);
		}		
	};

	/*
	* Obtener fecha de un string
	* Movimientos de red
	*/
	$scope.obtenerFecha = function(fechaString){
		let arrayFecha =fechaString.split(" ");
		return arrayFecha[0];
	}
	/*
	* Obtener hora de un string
	* Movimientos de red
	*/
	$scope.obtenerHora = function(fechaString)
	{
		let arrayFecha =fechaString.split(" ");
		return arrayFecha[1].substring(0,5);
	}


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
		8:"TARJETA EXTERNA"//"PANGO"
	};
	$scope.infoActividad=function(fechaInicio){
		$("#general-container_negocio_panel-body").unbind();

		/*$("#masActividad").prop("disabled",true);*/
		$("#masActividad").html("Cargando ...");
		$("#masActividad").show();
		var elementos=$("ul#thelist").children("li.list");
		var cantidad=elementos.length;
		var id;
		console.log("fechaInicio",fechaInicio);
		if(typeof fechaInicio!="undefined"&&fechaInicio!=null&&fechaInicio!=""&&fechaInicio!=false&&fechaInicio=='calendario'){
            $scope.fechaInicio = $scope.formatDate(new Date($scope.fechaInicio), 'dd/mm/yyyy');
			cantidad=0;
			$("ul#thelist").empty();

            var fechaSearch = $scope.fechaInicio.split("/");
            console.log(fechaSearch);
			var y=fechaSearch[2];
			var m=fechaSearch[1];
			var d=fechaSearch[0];

			var t=y+"-"+m+"-"+d+" 23:59:59";
			id="fecha<='"+t+"'";
		}else if(cantidad==0){
			id=1;
		}else{
			id=$("ul#thelist li.list").last().prop("id").substring(5);
			var t=$("#list-"+id).data("tiempo");
			id="fecha<='"+t+"'";
		}
		var sql="SELECT id, total,comision, fecha AS tiempo, DATE(fecha) AS fecha, STRFTIME('%H:%M',fecha) AS hora, tipoPago, TRIM(idDevice) as idDevice, TRIM(nombreDevice) as nombreDevice, lectorId, idTransaccion ";
		sql+=" FROM tb_salidas_ventas_vm WHERE "+id+" group by fecha ORDER BY  id DESC, fecha DESC, hora DESC LIMIT 10";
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
							var regExp=new RegExp("{"+key+"}","g");
							if(key=="id"){
								value=parseInt(rs.rows.item(i).id);
							}
							if(key=="tipoPago"){
								if(value == 8){
									var htmlTarjetaExterna = "<div class='row'>"+
										"<div class='col-xs-5'>"+
										"<span class='colorGeneral'><span class='vent_desc'>"+((rs.rows.item(i).lectorId && rs.rows.item(i).lectorId != 0) ? 'Lector: </span>' +$scope.arrayLectorByID(rs.rows.item(i).lectorId).nombre:'</span>')+"</span>"+
										"</div>"+
										"<div class='col-xs-6'>"+
										"<span class='colorGeneral'><span class='vent_desc'>"+((rs.rows.item(i).idTransaccion && parseInt(rs.rows.item(i).idTransaccion) != 0)?'Auth:</span>'+parseInt(rs.rows.item(i).idTransaccion):'</span>')+"</span>"+
										"</div>"+
									"</div>";
									var regExpTjEx=new RegExp("{tarjetaExterna}","g");

									html=html.replace(regExpTjEx,htmlTarjetaExterna);
								}else{
									var regExpTjEx=new RegExp("{tarjetaExterna}","g");
									html=html.replace(regExpTjEx,"");
								}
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
							html = html.replace('{idReenvio}',keyFBReenvio);
							var tipoReenvio = 0;
							if(rs.rows.item(i).tipoPago == 1 || rs.rows.item(i).tipoPago == 5 || rs.rows.item(i).tipoPago == 8)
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
					$("#thelist").append('');
					$("#masActividad").hide();
					if(rs.rows.length<10){
						$("#masActividad").show();
						$("#masActividad").html("No hay m&aacute;s operaciones para mostrar");
					}else{
						//$("#general-container_negocio_panel-body").scroll($scope.infoActividad);
						$("#masActividad").html("M&aacute;s");
						$("#masActividad").show();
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

					if(!$rootScope.isTPV && !printer.available && !$rootScope.isTPVSmartPOS){
							$('.imprimir-ticket').hide();
					}

					$('.imprimir-ticket').unbind("click");
					$('.imprimir-ticket').bind("click", function() {
						$scope.idVentaImpresion = $(this).attr("data-idVenta");
						$scope.$apply();
						console.warn($scope.idVentaImpresion);
						$scope.imprimirTicket();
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

						/*var sql="SELECT inv.id,det.nombre, CASE WHEN inv.isAgranel == 'true' THEN sum(det.cantidad/1000)/count(*)ELSE sum(det.cantidad)/count(*)END as piezas, (det.PrecioVenta-(det.descuento/det.cantidad)) as PrecioVenta, sum(det.total) as total,'' as descuento,'' as idOdp,'' as totalComisionTarjeta FROM tb_salidas_detalle_ventas_vm det LEFT JOIN tb_inventario inv on det.idProd = cast(inv.id as text) WHERE det.idVenta = ? GROUP BY det.nombre,inv.isAgranel,det.PrecioVenta,det.descuento,inv.id,det.idOdp";*/
						var quitProductQuickSale = " AND inv.id != '60100' AND inv.id != '50100' AND inv.id != '80100' AND inv.id != '70000' AND inv.id != '90100' AND inv.id != '20100' AND inv.id != '30100' AND inv.id != '70100'"
						var sql="SELECT id,nombre,sum(piezas) AS piezas, PrecioVenta,sum(total) AS total,descuento,idOdp,totalComisionTarjeta, idProd as idProducto, codigoBarras FROM (SELECT inv.id,det.nombre, CASE WHEN (inv.isAgranel == 'true' "+quitProductQuickSale+") THEN sum(det.cantidad/1000) ELSE sum(det.cantidad) END as piezas, (det.PrecioVenta-(det.descuento/det.cantidad)) as PrecioVenta, sum(det.total) as total,'' as descuento,'' as idOdp,'' as totalComisionTarjeta, det.idProd, inv.codigoBarras FROM tb_salidas_detalle_ventas_vm det LEFT JOIN tb_inventario inv on det.idProd = cast(inv.id as text) WHERE det.idVenta = ? GROUP BY det.nombre,inv.isAgranel,det.PrecioVenta,det.descuento,inv.id,det.idOdp) AS aux GROUP BY nombre,PrecioVenta";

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
											console.log("=>","htmlDescuento",htmlDescuento);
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
					/*$("#masActividad").prop("disabled",false);
					$("#masActividad").html("M&aacute;s");*/
					$("#general-container_negocio_panel-body").scroll($scope.infoActividad);
				}
			);
		});
	};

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

	$scope.closeModalComprobante = function()
	{
			$('#modal-comprobante').modal('hide');
			$comprobante.correoEnvio="";
	};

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
					if(reenvioComprobante && reenvioComprobante.length > 0)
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
							data.modulo = 'Ventas VM TC';
							if($scope.viewEnvioCorreo)
		            data.claveFormato = 'QpayEP';
							else if($scope.viewEnvioTelefono)
								data.claveFormato = '46';
							break;
					case 2:
							data.modulo = 'Pago Servicio';
							if($scope.viewEnvioCorreo)
								data.claveFormato = 'ServiciosEPP';
							else if($scope.viewEnvioTelefono)
								data.claveFormato = '47';

							break;
					case 3:
							data.modulo = 'Ventas VM';
							if($scope.viewEnvioCorreo)
								data.claveFormato = 'TicketEPP';
							else if($scope.viewEnvioTelefono)
								data.claveFormato = '46';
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

	/**
 	* Funcion para re-impresion de tickets
 	* @since 19/06/2017
 	* @author oreyes
 	*
 	*/
 	$scope.imprimirTicket = function()
 	{
 		//callback para re-impresion de ticket.
 		var functionGetInfoReimpresion = function(tx,rs)
 		{
 			var arrReimpresion = [];
 			//validar si encuentra la venta en bd local.
 			if(rs.rows.length > 0){
 				for (j = 0; j < rs.rows.length; j++) {
 					arrReimpresion.push(rs.rows.item(j));
 				}
				if($rootScope.isTPV){
						$scope.imprimirTicketTPV(arrReimpresion);
				}else if(printer.available){
						$scope.imprimirTicketBluetooth(arrReimpresion);
				}else if($rootScope.isTPVSmartPOS){
					$scope.imprimirTicketSmartPOS(arrReimpresion);
				}
 			}else{
 				var refReimprimir = firebase.database().ref("Tiendas/"+idTienda+"/reenvioComprobante/"+$scope.idVentaImpresion);
 				refReimprimir.once("value",function(snapshot){
 					console.log("Reenvio",snapshot.val());
 					arrReimpresion = snapshot.val();
 					if(arrReimpresion && arrReimpresion.length > 0){
						if($rootScope.isTPV){
								$scope.imprimirTicketTPV(arrReimpresion);
						}else if(printer.available){
								$scope.imprimirTicketBluetooth(arrReimpresion);
						}else if($rootScope.isTPVSmartPOS){
							$scope.imprimirTicketSmartPOS(arrReimpresion);
						}
 					}else{
 						$rootScope.warningMessage("No se encontro información del comprobante");
 					}
 				});
 			}
 		}

 		if($scope.idVentaImpresion){
 				dbSql.makeInDB('SELECT * FROM tb_reenvio_comprobante where idVenta = ?',[$scope.idVentaImpresion],functionGetInfoReimpresion,function(){ $rootScope.warningMessage("No se encontro información del comprobante"); });
 		}else {
 			  $rootScope.warningMessage("No se pudo realizar la peticion");
 		}

 	};

 	/**
 	 * Se replica impresiond e ticket en TPV de sales controller.
 	*/
 	$scope.imprimirTicketTPV = function(arrReimpresion)
 	{
 		for( var j = 0 ; j < arrReimpresion.length ; j++)
 		{
			if(arrReimpresion[j].tipo == 3)
			{
 				var arregloParaImprimir = [];
 				var fechaHora = arrReimpresion[j].fecha.split(" ");
 				var hora = fechaHora[1].split(".")[0];

 				var venta = angular.fromJson(arrReimpresion[j].data);
				var ventaDetalle = angular.fromJson(arrReimpresion[j].dataTPV);
				var ofertas = angular.fromJson(arrReimpresion[j].ofertas);
 				arregloParaImprimir.push("Align_Center");
 				arregloParaImprimir.push(venta.tienda+"\n\n");
 				arregloParaImprimir.push("Align_Left");
 				arregloParaImprimir.push("Venta: " + venta.folioVenta+"\n");
 				arregloParaImprimir.push("Align_Left");
 				arregloParaImprimir.push(fechaHora[0]+"              "+hora+"\n\n");
 				arregloParaImprimir.push("Align_Left");
 				arregloParaImprimir.push("Cant.    Uni.   Pre.Uni. Importe\n");
 				arregloParaImprimir.push("Align_Left");
 				var subtotalTicket = 0;

 				for(var i = 0; i<venta.productos.length; i++)
 				{
 							var importe = 0;
 							/*if ($scope.ventaParaImprimir[i].isAgranel) {
 								var pza  = ($scope.ventaParaImprimir[i].infoGranel[0].numProdExistencia / parseFloat($scope.ventaParaImprimir[i].infoGranel[0].quantityGranel).toFixed(3));
 								var impt =  $scope.ventaParaImprimir[i].precioVenta.toFixed(2)/pza;
 								importe = (pza * impt);

 								arregloParaImprimir.push("   "+pza+"     "+                          "PZA"+"    "+                          impt+"    "+                         $scope.ventaParaImprimir[i].precioVenta.toFixed(2)+"\n");
 							}else{*/
 								importe = (venta.productos[i].precioVenta * venta.productos[i].numProdExistencia);

 								arregloParaImprimir.push(venta.productos[i].descripcion.substring(0,30) + "\n");
 								arregloParaImprimir.push("   "+(!venta.productos[i].cantidad ? 0 : venta.productos[i].cantidad) +"     "+
 															 venta.productos[i].unidad+"    "+
 															 venta.productos[i].precioUnitario+"    "+
 															 venta.productos[i].importe+"\n");
 							//}

 							subtotalTicket += importe;

 				}
				if(ofertas && ofertas.length > 0){
					$.each(ofertas,function(index,value){
						arregloParaImprimir.push("Align_Left");
						arregloParaImprimir.push(value.offerDescription+"\n");
						arregloParaImprimir.push("Align_Right");
						arregloParaImprimir.push("-"+value.totalDiscount+"\n");
					});
				}

 					arregloParaImprimir.push("Align_Right");
 					arregloParaImprimir.push("==============\n");
 					arregloParaImprimir.push("Subtotal: $"+ventaDetalle.subtotal.toFixed(2)+"\n");
 					arregloParaImprimir.push("Total: $"+ventaDetalle.total+"\n");
 					arregloParaImprimir.push("Efectivo: $"+(!ventaDetalle.efectivo ? 0 : ventaDetalle.efectivo)+"\n");
 					arregloParaImprimir.push("Cambio: $"+(!ventaDetalle.cambio ? 0 : ventaDetalle.cambio)+"\n\n\n");
 					arregloParaImprimir.push("Align_Center");
 					arregloParaImprimir.push("Atendido por: "+venta.vendedor+"\n");
 					arregloParaImprimir.push("Tipo de Pago: " + venta.tipoDePago +"\n");

					if(ventaDetalle.clienteFiado && venta.tipoDePago == "Fiado" ){
						arregloParaImprimir.push("Cliente : " + ((ventaDetalle.clienteFiado.nombre ? ventaDetalle.clienteFiado.nombre : " ")
																									+" " + (ventaDetalle.clienteFiado.apMaterno ? ventaDetalle.clienteFiado.apMaterno  : " ")
																									+" " + (ventaDetalle.clienteFiado.apPaterno ? ventaDetalle.clienteFiado.apPaterno : " ")).substring(0,30) +"\n");
					}
 					arregloParaImprimir.push("Gracias por su compra\n");
 					
 					//PluginPuertosTPV.imprimir(arregloParaImprimir);
 					$scope.ventaParaImprimir = {};
 			}
		}
 	};

	 $scope.imprimirTicketBluetooth = function(arrReimpresion){
		$printService.imprimirTicketBluetoothMiNegocio(arrReimpresion,$scope.montoQPS).then(
			function(){
				$scope.ventaParaImprimir = {};
			}
		).catch(function (error) {
                console.error("No fue posible conectar la impresora: " + error);
        });
	}

	$scope.imprimirTicketSmartPOS = function(arrReimpresion){
		$rootScope.modal_printingTPV();
		$printService.imprimirTicketSmartPOSMiNegocio(arrReimpresion,$scope.montoQPS).then(
			function(){
				$scope.ventaParaImprimir = {};
				$rootScope.closeModal_printingTPV();
			}
		).catch(function (error) {
				console.error("No fue posible conectar la impresora: " + error);
				$rootScope.closeModal_printingTPV(error);
        });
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
            case "dd/mm/yyyy":{
                fechaFormateada = dia + "/" + mes + "/" + anio;
                break;
            }
        }

        return fechaFormateada;
    };

	$scope.exitoShow = function(msg){
		$("#toastExito").fadeIn();
		setTimeout(function(){
        $("#toastExito").fadeOut();
		}, 4000);
	};

	////
	//Cargar Graficas
	////
	$scope.configGraficas={ingresos:{},clientes:{},ticketPromedio:{}};
	$scope.infoMiNegocio=function(fecha){
		$("p.fecha").css("text-decoration","none");
		$("span."+fecha+" p.fecha").css("text-decoration","underline");

		var hoy=$scope.changeFormatDate(new Date);
		//Consultas de puntos a graficar
		var queries={
			hoy:{
				ingresos:"SELECT SUM(total) AS y, STRFTIME('%H',fecha) AS x FROM tb_salidas_ventas_vm WHERE DATE(fecha)='"+hoy+"' GROUP BY x",
				clientes:"SELECT COUNT(*) AS y, STRFTIME('%H',fecha) AS x FROM tb_salidas_ventas_vm WHERE DATE(fecha)='"+hoy+"' GROUP BY x",
				ticketPromedio:"SELECT SUM(total)/COUNT(*) AS y, STRFTIME('%H',fecha) AS x FROM tb_salidas_ventas_vm WHERE DATE(fecha)='"+hoy+"' GROUP BY x",
			},
			semana:{
				ingresos:"SELECT SUM(total) AS y, DATE(fecha) AS x FROM tb_salidas_ventas_vm WHERE fecha>=DATE('now','-7 days') GROUP BY x",
				clientes:"SELECT COUNT(*) AS y, DATE(fecha) AS x FROM tb_salidas_ventas_vm WHERE fecha>=DATE('now','-7 days') GROUP BY x",
				ticketPromedio:"SELECT SUM(total)/COUNT(*) AS y, DATE(fecha) AS x FROM tb_salidas_ventas_vm WHERE fecha>=DATE('now','-7 days') GROUP BY x",
			},
			mes:{
				ingresos:"SELECT SUM(total) AS y, DATE(fecha) AS x FROM tb_salidas_ventas_vm WHERE fecha>=DATE('now','-30 days') GROUP BY x",
				clientes:"SELECT COUNT(*) AS y, DATE(fecha) AS x FROM tb_salidas_ventas_vm WHERE fecha>=DATE('now','-30 days') GROUP BY x",
				ticketPromedio:"SELECT SUM(total)/COUNT(*) AS y, DATE(fecha) AS x FROM tb_salidas_ventas_vm WHERE fecha>=DATE('now','-30 days') GROUP BY x",
			},
			anio:{
				ingresos:"SELECT SUM(total) AS y, STRFTIME('%m',fecha) AS x FROM tb_salidas_ventas_vm WHERE fecha>=DATE('now','-365 days') GROUP BY x",
				clientes:"SELECT COUNT(*) AS y, STRFTIME('%m',fecha) AS x FROM tb_salidas_ventas_vm WHERE fecha>=DATE('now','-365 days') GROUP BY x",
				ticketPromedio:"SELECT SUM(total)/COUNT(*) AS y, STRFTIME('%m',fecha) AS x FROM tb_salidas_ventas_vm WHERE fecha>=DATE('now','-365 days') GROUP BY x",
			}
			/*semana:{
				ingresos:"SELECT SUM(total) AS y, DATE(date) AS x FROM ticket WHERE STRFTIME('%W',date)=STRFTIME('%W') GROUP BY x",
				clientes:"SELECT COUNT(*) AS y, DATE(date) AS x FROM ticket WHERE STRFTIME('%W',date)=STRFTIME('%W') GROUP BY x",
				ticketPromedio:"SELECT SUM(total)/COUNT(*) AS y, DATE(date) AS x FROM ticket WHERE STRFTIME('%W',date)=STRFTIME('%W') GROUP BY x",
			},
			mes:{
				ingresos:"SELECT SUM(total) AS y, STRFTIME('%W',date) AS x FROM ticket WHERE STRFTIME('%m',date)=STRFTIME('%m') GROUP BY x",
				clientes:"SELECT COUNT(*) AS y, STRFTIME('%W',date) AS x FROM ticket WHERE STRFTIME('%m',date)=STRFTIME('%m') GROUP BY x",
				ticketPromedio:"SELECT SUM(total)/COUNT(*) AS y, STRFTIME('%W',date) AS x FROM ticket WHERE STRFTIME('%m',date)=STRFTIME('%m') GROUP BY x",
			}*/
		};
		$.each(queries[fecha],function(key,value){
			dbSql.makeInDB(
				value,
				[],
				function(tx, rs) {
					var puntos=[];
					for (var i = 0; i < rs.rows.length; i++) {
						puntos.push(rs.rows.item(i));
					}
					$scope.graficarMiNegocio(fecha,key,puntos);
		        },
		        function(tx, err) {
					console.log("error interno ",err);
					alert("Error interno select: "+err);
				}
			);
		});
	};

	$scope.graficarMiNegocio=function(fecha,clase,puntos){
		//Consultas de punto de comparacion
		var date=new Date();
		date.setDate(date.getDate() - 1);
		var ayer=$scope.changeFormatDate(date);

		var queries={
			hoy:{
				ingresos:"SELECT SUM(total) AS anterior, DATE(fecha) AS fecha FROM tb_salidas_ventas_vm WHERE DATE(fecha)='"+ayer+"' GROUP BY fecha",
				clientes:"SELECT COUNT(*) AS anterior, DATE(fecha) AS fecha FROM tb_salidas_ventas_vm WHERE DATE(fecha)='"+ayer+"' GROUP BY fecha",
				ticketPromedio:"SELECT SUM(total)/COUNT(*) AS anterior, DATE(fecha) AS fecha FROM tb_salidas_ventas_vm WHERE DATE(fecha)='"+ayer+"' GROUP BY fecha"
			},
			semana:{
				ingresos:"SELECT SUM(total) AS anterior FROM tb_salidas_ventas_vm WHERE fecha<DATE('now','-7 days') AND fecha>=DATE('now','-14 days')",
				clientes:"SELECT COUNT(*) AS anterior FROM tb_salidas_ventas_vm WHERE fecha<DATE('now','-7 days') AND fecha>=DATE('now','-14 days')",
				ticketPromedio:"SELECT SUM(total)/COUNT(*) AS anterior FROM tb_salidas_ventas_vm WHERE fecha<DATE('now','-7 days') AND fecha>=DATE('now','-14 days')"
			},
			mes:{
				ingresos:"SELECT SUM(total) AS anterior FROM tb_salidas_ventas_vm WHERE fecha<DATE('now','-30 days') AND fecha>=DATE('now','-60 days')",
				clientes:"SELECT COUNT(*) AS anterior FROM tb_salidas_ventas_vm WHERE fecha<DATE('now','-30 days') AND fecha>=DATE('now','-60 days')",
				ticketPromedio:"SELECT SUM(total)/COUNT(*) AS anterior FROM tb_salidas_ventas_vm WHERE fecha<DATE('now','-30 days') AND fecha>=DATE('now','-60 days')"
			},
			anio:{
				ingresos:"SELECT SUM(total) AS anterior FROM tb_salidas_ventas_vm WHERE fecha<DATE('now','-365 days') AND fecha>=DATE('now','-730 days')",
				clientes:"SELECT COUNT(*) AS anterior FROM tb_salidas_ventas_vm WHERE fecha<DATE('now','-365 days') AND fecha>=DATE('now','-730 days')",
				ticketPromedio:"SELECT SUM(total)/COUNT(*) AS anterior FROM tb_salidas_ventas_vm WHERE fecha<DATE('now','-365 days') AND fecha>=DATE('now','-730 days')"
			}
			/*semana:{
				ingresos:"SELECT SUM(total) AS anterior, STRFTIME('%W',date) AS fecha FROM ticket WHERE STRFTIME('%W',date)+0=STRFTIME('%W')-1 GROUP BY fecha",
				clientes:"SELECT COUNT(*) AS anterior, STRFTIME('%W',date) AS fecha FROM ticket WHERE STRFTIME('%W',date)+0=STRFTIME('%W')-1 GROUP BY fecha",
				ticketPromedio:"SELECT SUM(total)/COUNT(*) AS anterior, STRFTIME('%W',date) AS fecha FROM ticket WHERE STRFTIME('%W',date)+0=STRFTIME('%W')-1 GROUP BY fecha"
			},
			mes:{
				ingresos:"SELECT SUM(total) AS anterior, STRFTIME('%m',date) AS fecha FROM ticket WHERE STRFTIME('%m',date)+0=STRFTIME('%m')-1 GROUP BY fecha",
				clientes:"SELECT COUNT(*) AS anterior, STRFTIME('%m',date) AS fecha FROM ticket WHERE STRFTIME('%m',date)+0=STRFTIME('%m')-1 GROUP BY fecha",
				ticketPromedio:"SELECT SUM(total)/COUNT(*) AS anterior, STRFTIME('%m',date) AS fecha FROM ticket WHERE STRFTIME('%m',date)+0=STRFTIME('%m')-1 GROUP BY fecha"
			}*/
		};
		var meses3letras=[
			"Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"
		];
		var total=0;
		var labels=[];
		var data=[];
		console.log("graficarMiNegocio",puntos);

		if(puntos.length>0){
			$("#grafica-"+clase).show();
			$("#vacio-"+clase).hide();
		}else{
			$("#grafica-"+clase).hide();
			$("#vacio-"+clase).show();
		}

		if(puntos.length==1){
			labels.push("");
			data.push(null);
		}
		$.each(puntos,function(index,value){

			total+=this.y;
			if(fecha=="anio"){
				labels.push(meses3letras[parseInt(this.x)-1]);
			}else if(fecha=="mes"||fecha=="semana"){
				var aux=this.x.split("-");
				console.log("clase",clase);
				console.log("label",aux[2]+" "+meses3letras[aux[1]-1]);
				labels.push(aux[2]+" "+meses3letras[aux[1]-1]);
			}else{
				labels.push(parseInt(this.x));
			}
			data.push(this.y);

			if(index<puntos.length-1){
				if(fecha=="anio"||fecha=="hoy"){
					var aux=parseInt(this.x);


					while(aux+1!=puntos[index+1].x){
						data.push(0);
						if(fecha=="anio"){
							labels.push(meses3letras[parseInt(aux+1)-1]);
						}else{
							labels.push(parseInt(aux+1));
						}
						aux++;
					}
				}else{
					var dateAux=new Date(this.x);
					dateAux.setDate(dateAux.getDate() + 1);

					var dateNext=new Date(puntos[index+1].x);
					var dNext=dateNext.getUTCDate();
					var mNext=dateNext.getUTCMonth();


					while(!(dateAux.getUTCDate()==dNext&&dateAux.getUTCMonth()==mNext)){
						data.push(0);
						labels.push(dateAux.getUTCDate()+" "+meses3letras[dateAux.getUTCMonth()]);
						dateAux.setDate(dateAux.getDate() + 1);
					}
				}
			}



			console.log("labels",labels);
		});
		if(puntos.length==1){
			labels.push("");
			data.push(null);
		}
		total=Math.round(total*100)/100;
		$("#monto-"+clase).html(total);
		$("#porcen-"+clase).empty();
		$scope.configGraficas[clase].data.labels=labels;
		$scope.configGraficas[clase].data.datasets[0].data=data;
		console.log("$scope.configGraficas[clase]",$scope.configGraficas[clase]);
		window[clase].update();
		dbSql.makeInDB(
			queries[fecha][clase],
			[],
			function(tx, rs) {
				var punto=null;
				for (var i = 0; i < rs.rows.length; i++) {
					punto=rs.rows.item(i);
				}
				var porcentaje;
				console.log("punto");
				console.log(punto);
				if(punto!=null){
					//TODO imagen positivo negativo
					console.log("punto.anterior");
					console.log(punto.anterior);
					porcentaje=Math.round(((total*100/punto.anterior)-100)*100)/100;
					console.log("porcentaje");
					console.log(porcentaje);
					if(porcentaje<0){
						porcentaje*=-1;
						$("#imagen-"+clase).prop("src","img/"+$rootScope.proyect+"/ta/bajar.svg");
					}else{
						$("#imagen-"+clase).prop("src","img/"+$rootScope.proyect+"/ta/subir.svg");
					}
					if(punto.anterior==null||punto.anterior==0){
						console.log("punto.anterior null");
						$("#porcen-"+clase).html("");
					}else{
						console.log("punto.anterior no null");
						$("#porcen-"+clase).html(porcentaje+"%");
					}
				}
	        },
	        function(tx, err) {
				console.log("error interno ",err);

				alert("Error interno select: "+JSON.stringify(err));
			}
		);
	};
	////////////////////////


	function negocioReady(){

		/*if(window.localStorage.getItem("ayudaMiNegocio")==null){
            setTimeout($rootScope.pintarAyuda,1000);
            window.localStorage.setItem("ayudaMiNegocio",true);
        }*/

		// setTimeout(function(){
		// 	if(firstSynced)
		// 		$scope.messageShow(" <strong>¡Ups! </strong> La información no esta completa, aun se esta sincronizando.", 4500);
		// },750);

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
	                		/*gridLines:{
                				display:false//Oculta grid
                			},*/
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

				if ($location.path() !== '/mi-negocio-mosaico') {
				  	$scope.resumenBE(false);
					  
	     }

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

        //Carga de calendario
        var todayDate = new Date();
        $('.datepicker').datepicker({
            autoclose: true,
            disableTouchKeyboard: true,
            language: "es",
            format: 'mm/dd/yyyy'
			// ,setDate: todayDate
        });
		$('.datepickerMovimientos').datepicker({
            autoclose: true,
            disableTouchKeyboard: true,
            language: "es",
            format: 'dd/mm/yyyy'
			// ,setDate: todayDate
        });
        $("#fechaInicio").val($scope.formatDate(new Date((todayDate.getMonth()+1)+"/"+todayDate.getDate()+"/"+todayDate.getFullYear()), 'dd/mm/yyyy'));
        $("#fechaCuenta").val($scope.formatDate(new Date((todayDate.getMonth()+1)+"/"+todayDate.getDate()+"/"+todayDate.getFullYear()), 'dd/mm/yyyy'));
	}

	$scope.changeDate = function(){
		$("#lista_edoCuenta_html").empty();
		$("#masCuenta").prop("disabled",true);
		$("#masCuenta").html("<i class='fa fa-spinner' aria-hidden='true'></i> Cargando ...");
		// setTimeout(function(){
			$scope.resumenBE(false);
		// }, 100);
	};

	/*$rootScope.$on("rootNegocioReady", function(){
		console.log("rootNegocioReady");
		//negocioReady();
    });*/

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

	$scope.changeFormatDate = function(dateOut){
		var date = new Date(dateOut);
		return date.getFullYear()+"-"+twoDigitNumber(date.getMonth()+1)+"-"+twoDigitNumber(date.getDate());
	}

	// function getMovimientosME(tipo, fechaInicio, fechaFin){
	// 	var deferred = $q.defer();
	// 	var failFunction = function(msg){
	// 		console.log("Error getMovimientosME: " + msg);
	// 		deferred.reject(msg);
	// 	};

	// 	var functionSuccess= function(paramEncripter){

	// 		var fSuccess = function(contEncripter){

	// 			var successTransaction = function(objService){

	// 				var transactionSuccess = function(response){
	// 					if(response && response != ""){
	// 						let movimientosResp = JSON.parse(response);
	// 						var arrayRows = null;
	// 						if(Array.isArray(movimientosResp.movimientos))
	// 							var arrayRows = movimientosResp.movimientos;
	// 						else
	// 							var arrayRows = [];

	// 						deferred.resolve(arrayRows);
	// 					}else{
	// 						failFunction("Error en los parametros del servidor");
	// 					}													
	// 				};

	// 				if(objService.response.error && objService.response.error != "false"){
	// 				   failFunction("¡Error "+objService.response.idError+"! "+objService.response.msg);
	// 				} else {
	// 				   desencriptarThread(objService.response.msg,transactionSuccess, failFunction, null, null, infoService.key);
	// 				}
	// 			}

	// 			var request = {"request":
	// 				{
	// 				   "param" : $scope.param,
	// 				   "cont" : contEncripter
	// 				}
	// 			};
	// 			console.log("ConsultaSaldoBolsaFabricante",JSON.stringify(request));
	// 			servicioPOSTConsultaMovimientosME(JSON.stringify(request), successTransaction, failFunction, "consultaMovimientosME",10000);
	// 		};

	// 		$scope.param = paramEncripter;

	// 		var cont = 	{
	// 			"transaccion": {
	// 				"infoTransaccion": {
	// 			  		"type":"BDR",
	// 			  		"idTipoPago":5,
	// 			  		"idTransSwitch": generateIdTransaction(infoService.idUsuarioOrigen)
	// 				},
	// 				"aliasUsuarioOrigen": infoService.alias,
	// 				"tipoBolsa":tipo,
	// 				"fecha_inicial":setDateZero(fechaInicio.getDate())+"/"+setDateZero(fechaInicio.getMonth()+1)+"/"+setDateZero(fechaInicio.getFullYear()),
	// 				"fecha_final":setDateZero(fechaFin.getDate())+"/"+setDateZero(fechaFin.getMonth()+1)+"/"+setDateZero(fechaFin.getFullYear())
	// 			}
	// 		}

	// 		encriptarThread(JSON.stringify(cont),fSuccess,failFunction,null,null,infoService.key);
	// 	};

	// 	var param = {
	// 		  "idUsuario" : parseInt(idTienda),
	// 		  "idUsuarioOrigen":parseInt(infoService.idUsuarioOrigen),
	// 		  "idDisp" : String(infoService.macAddress),
	// 		  "idTransaction":String(generateIdTransaction(infoService.idUsuarioOrigen)),
	// 		  "cifrado": true,
	// 		  "idApp" : infoService.idAppMovil,
	// 		  "appVersion" : infoService.versionApp,
	// 		  "versionBD":String(versionComisiones),
	// 		  "macAddress": String(infoService.macAddress)
	// 	};
	// 	encriptarThread(JSON.stringify(param),functionSuccess, failFunction,null,null,passphrase);
	// 	return deferred.promise;
	// };

});
app.controller('minegocioDetalleController', function($scope, $location, $rootScope, $timeout){

	$rootScope.backHeader=function(){
		window.location = "#mi-negocio-mosaico";
	}

	/** Obtiene el valor descriptivo de tipos de pago */
	function setDateZero(date){
		return date < 10 ? '0' + date : date;
	}

	$scope.getPaymentType = function (num){
		//Tipo pago
		var type = "";
		switch(num) {
		    case 1:
		        type = "EFECTIVO";
		        break;
		    case 2:
		        type = "TARJETA CREDITO";
		        break;
		    case 3:
		        type = "TARJETA DEBITO";
		        break;
		    case 4:
		        type = "MOVIL";
		        break;
		    case 5:
		        type = "FIADO";
		        break;
		    case 6:
		        type = "BOLSA";
		        break;
		    case 7:
		        type = "PENDIENTE";
		        break;
		    case 8:
		        type = "PANGO";
		        break;
		    default:
		    	type = "Sin información";
		}
		return type;
	};
	/** Obtiene el valor descriptivo de tipos de dispositivo */
	$scope.getDeviceType = function (device){
		//Tipo pago
		var type = "";
		switch(device) {
		    case "Mobile":
		        type = "Móvil";
		        break;
		    default:
		    	type = "Terminal";
		}
		return type;
	}

	$rootScope.direccion = $location.path();
	$scope.TotalNetoRep = 0;
	$scope.TotalProfitRep = 0;
	$scope.TotalCostRep = 0;

	$scope.btnSuccessRep = function(){
		$location.path("/mi-negocio");
	}

	$('#fecha1').datepicker({
		format: "dd/mm/yyyy",
    	language: "es"
	});

	$('#fecha2').datepicker({
		format: "dd/mm/yyyy",
    	language: "es"
	});

	$scope.detalleInventario = [];

	/**Ejemplo de vista stock*/
	$scope.changeFormatDate = function(dateOut){
		var date = new Date(dateOut);
		return date.getFullYear()+"-"+twoDigitNumber(date.getMonth()+1)+"-"+twoDigitNumber(date.getDate());
	}


	/*
	*	Reporte del día aun con couch
	*/


	$scope.resumenDia = function (f_start, f_end){
		if(cb != null){
			var reporteResumenDia = {
	            resumen: {
	                map: function(doc) {
	                    if(doc.dTy == "Ticket") {
                        	emit(doc, {});
	                    }
	                }.toString()
	            }
			};
			cb.createDesignDocument("_design/reporteResumenDia", reporteResumenDia);
			docReporteResumenDia = cb.getView("_design/reporteResumenDia", "resumen");

			var object = [];
			$scope.TotalNetoRep = 0;
			$scope.TotalProfitRep = 0;
			$scope.TotalCostRep = 0;
			var dateCompareStart = $scope.changeFormatDate(f_start);
			var dateCompareEnd = $scope.changeFormatDate(f_end);
			for(i=0; i<docReporteResumenDia.rows.length; i++){
				var doc = docReporteResumenDia.rows[i].value;
				if (JSON.stringify(docReporteResumenDia.rows[i].value) == "{}") {
					doc = docReporteResumenDia.rows[i].key;
				}
				var dateIn = docReporteResumenDia.rows[i].key.date;
				var dateCompareDoc = "1000-01-01";
				if(dateIn.length>=10){
					dateCompareDoc = $scope.changeFormatDate(new Date(dateIn.substring(0,4),(parseInt(dateIn.substring(5,7))-1),dateIn.substring(8,10)).getTime());
				}
				if(Date.parse(dateCompareDoc) >= Date.parse(dateCompareStart) && Date.parse(dateCompareDoc) <= Date.parse(dateCompareEnd)){
					//object.push(docReporteResumenDia.rows[i].key);
					$scope.TotalNetoRep += parseFloat(doc.total);
					$scope.TotalProfitRep += parseFloat(doc.profit);
					var value = {
				       "tiket": doc._id,
					   "venta": doc.total,
					   "profit": doc.profit,
					   "fecha": doc.date,
					   "atmId": doc.atmId,
					   "paymentTypeId": $scope.getPaymentType(doc.paymentTypeId),
					   "deviceTypeId": $scope.getDeviceType(doc.deviceTypeId)
			       	};
					object.push(value);
				}
			};
			$scope.TotalCostRep = $scope.TotalNetoRep - $scope.TotalProfitRep;
			return object;
		}else{//Ejemplo para pruebas en web
			var value = [{
				       "tiket": 1,
					   "venta": 100,
					   "profit": 10,
					   "fecha": '2015-12-30 15:22',
					   "atmId": 1,
					   "paymentTypeId": 1,
					   "deviceTypeId": "Mobile"
			       	},{
				       "tiket": 2,
					   "venta": 200,
					   "profit": 20,
					   "fecha": '2015-12-30 15:22',
					   "atmId": 1,
					   "paymentTypeId": 1,
					   "deviceTypeId": "Mobile"
			       	}];
			return value;
		}
	}
	// //Reporte
	// $scope.detalleInventario = $scope.resumenDia(new Date().getTime(), new Date().getTime());//Mes es uno menos

	$scope.searchTicketsWithFilter = function (){
		if(($scope.fecha1!="" && $scope.fecha1 !== undefined) && ($scope.fecha2 != "" && $scope.fecha2 !== undefined)){
			f1 = $scope.fecha1.split("/");
			f2 = $scope.fecha2.split("/");
			$scope.destroyTableReport();
			$scope.detalleInventario = $scope.resumenDia(new Date(f1[2],(f1[1])-1,f1[0]).getTime(), new Date(f2[2],(f2[1])-1,f2[0]).getTime());
			$scope.loadTableReport();
		}else{
			alert("Es necesario seleccionar las dos fechas");
		}
	}

	$scope.destroyTableReport = function (){
		$('#productos').addClass("hide");
		$('#productos').DataTable().destroy();
	}
	$scope.loadTableReport = function (){
		$timeout(function() {
			$('#productos').DataTable({
				responsive: true,
				"oLanguage": {
					"oPaginate": {
						"sFirst": "Primera pagina",
						"sLast": "Última pagina",
						"sNext": "Siguiente",
						"sPrevious": "Anterior"
					},
					"sEmptyTable": "No se han añadido productos",
					"sInfo": "Mostrando registros del _START_ al _END_ de un Total de _TOTAL_",
					"sInfoEmpty": "Sin datos que mostrar",
					"sInfoFiltered": "registros encontrados",
					"sLengthMenu": "Mostrar _MENU_ registros",
					"sSearch": "Buscar:",
					"sZeroRecords": "Sin datos para mostrar"
				}
			});
		}, 0);
		$('#cargando_tabla').addClass("hide");
		$('#productos').removeClass("hide");
	}

	$rootScope.gotTofiados = function(){
        $location.path("/fiados");
    }

    function movimientoBolsaFabricante(){
		var ref = firebase.database().ref("/moviminetosBolsa");
		ref.orderByChild("tiendaId").equalTo(parseInt(infoService.idTienda)).once("value", function(snapshot) {
			var movimientos=snapshot.val();
			var keys=Object.keys(movimientos);
			//var arr=[];
			for(var i=0;i<keys.length;i++){
				var movimiento=movimientos[keys[i]];
				if($rootScope.idFabricanteBolsa==movimiento.fabId){
					//arr.push(angular.copy(movimiento));
					nombreMovimientoBolsaFabricante(arr,movimiento);
				}
			}
		});
    }

    function nombreMovimientoBolsaFabricante(arr,movimiento){
    	if(typeof movimiento.retoId!="undefined"){
	    	var ref = firebase.database().ref("/retosVm/"+movimiento.retoId+"/nombre").once("value", function(snapshot) {
	    		movimiento.nombre=snapshot.val();
	    		mostrarMovimientosBolsa(movimiento);
	    		//arr.push(angular.copy(movimiento));
	    	});
	    }else{
	    	movimiento.nombre=snapshot.val();//TODO VALIDAR
	    	mostrarMovimientosBolsa(movimiento);
	    }
    }

    function mostrarMovimientosBolsa(movimiento){
    	$.get("includes/mi-negocio/movimiento_bolsa.html",function(htmlOriginal){
    		$.each(this,function(key,value){
				var regExp=new RegExp("{"+key+"}","g");
				html=html.replace(regExp,value);
				html = html.replace('{proyect}',$rootScope.proyect);
			});
			$("#lista_edoCuenta_html").append(html);
    	});
    }
});
