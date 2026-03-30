app.controller('inventarioAjustesController', function($scope, $location, $rootScope, factoryDownload, $scanCB){

		$rootScope.backHeader=function(){
				window.location = "#inventario_menu";
		};

		$scope.searchByUPC = function (name){
				var upc  = name;
				upc = upc.trim();
				$scope.processCode(upc);
				var codigoSearch = [String(upc)];
		};

		$scope.writeFBInventory = function(object){
				var ref = firebase.database().ref("movimientosInventario/"+infoService.idTienda);
				var key = ref.child(infoService.idTienda).push().key;
				ref.child(key).set(object);
		};

		$scope.deleteRegistrosInventory = function(object){
				object.forEach(function(element){
						dbSql.makeInDB("delete  from  tb_movimientos_inventario_offline where idMovimiento ="+element,[],function(tx,rs){
			 					console.log("movimiento borrado");
		 				},function(err){
			 					console.log("error al borrar venta",err);
		 				});
				});
		};

		$scope.writeOffline = function(object){
				var timeInMillis = new Date().getTime();
				dbSql.makeInDB("insert into  tb_movimientos_inventario_offline values ('"+timeInMillis+"','"+JSON.stringify(object)+"') ",
						[],
				 		function(tx, rs){console.log("registro_controller | movimientos offline", rs);},
				 		function(err){console.log("Error al crear tabla de offline", err);}
			 	);
		};

		$scope.writeOnlineFB = function(object){
				dbSql.makeInDB("select * from  tb_movimientos_inventario_offline ",
			 			[],
			 			function(tx, rs){
								var jsonObjects = [];
						 		var timsArray = [];
					 			var it = rs.rows.length;
					 			if(it===0){
						 				$scope.writeFBInventory(object);
					 			}else{
						 				for (var i = 0; i < it; i++) {
												var venta = JSON.parse(rs.rows[i].objeto.replace('"{"','{"').replace('"}"','"}'));
												var delTims =  rs.rows[i].idMovimiento;
												jsonObjects.push(venta);
												timsArray.push(delTims);
												if (i+1 == it) {
														console.log(jsonObjects);
														jsonObjects.forEach(function(element,index){
																$scope.writeFBInventory(element);
																if (index+1 == it) {
																		$scope.writeFBInventory(object);
																		$scope.deleteRegistrosInventory(timsArray);
																}
														});
												}
										}
								}
			 			},
			 			function(err){
				 				console.log("Error al crear tabla de offline", err);
				 				$scope.writeFBInventory(object);
		 				}
		 		);
		};

		$scope.sendTPVInventory = function(objProduct,enInventario,arrayUMV){
				var objProd={};
				objProd.Id = objProduct.id;//": "0006698491924",
				objProd.Nombre = objProduct.nombre;//": "JHFJHJGF",
				objProd.Descripcion = objProduct.descripcion;//": "MNBKHVKH",
				objProd.IdUnidadDeMedida = objProduct.idUnidadDeMedida;//": "14",
				objProd.Cantidad = objProduct.cantidad;//": "5.0",
				objProd.IdSubcategoria = objProduct.idSubcategoria;//": "82",
				objProd.IdFabricante = objProduct.idFabricante;//": "77",
				objProd.ImagePath = objProduct.pathSmallBitmap;//": "generico_01",
				objProd.CodigoDeBarras = objProduct.codigoBarras;//": "0006698491924",
				objProd.PrecioCompra = objProduct.precioCompra;//": "15.0",
				objProd.PrecioVenta = objProduct.precioVenta;//": "16.0",
				objProd.isAgranel = objProduct.isAgranel;//": "false",
				/**/objProd.IdDistribuidorExterno = objProduct.idDistribuidorExterno;//": "1459202859365-1",
				objProd.IdDistribuidorVM = objProduct.idDistribuidorVM;//": "0",
				objProd.ExistenciaMinima = objProduct.existenciaMinima;//": "5",
				objProd.ExistenciaOptima = objProduct.existenciaOptima;//": "5",
				/**/objProd.NumProdExistencia = objProduct.numProdExistencia;//": "5",
				objProd.Rotacion = objProduct.rotacion;//": "0.0",
				objProd.isFavorito = objProduct.favorito;//": "false"

				//No se usan con el nuevo cambio de BDs
				objProd.NumPiezasPaquete = 1;//": "0",
				/**/objProd.PrecioSugerido = 0;//": "16.0",
				/**/objProd.PrecioVentaMercado = 0;//": "0.0",
				/**/objProd.isEnInventario = typeof enInventario=="undefined"||enInventario===null?true:enInventario;//objProduct.;//": "true",
				/**/objProd.isEnInventarioMayorista = false;//": "false",

				console.log("lugar completo del ajuste",objProduct);

				var date=new Date();
				var fecha = date.getFullYear()+"-"+twoDigitNumber(date.getMonth()+1)+"-"+twoDigitNumber(date.getDate())+" "+twoDigitNumber(date.getHours())+":"+twoDigitNumber(date.getMinutes())+":"+twoDigitNumber(date.getSeconds())+"."+date.getMilliseconds();

				var inventory ={};
				inventory.type="producto";
				inventory.timeStamp=fecha;
				inventory.object=objProd;
				//inventory.object.isAgranel = inventory.object.isAgranel ? 1:0;

				//Guardar Inventario para sincronizar
				var objSinc = {
						type:"inventario",
						timestamp: fecha,
						object: JSON.stringify(inventory)
				};
				console.log("ObjectSincronice",JSON.stringify(objSinc),objSinc);

				var functionSuccess = function(){
						if((objProd.isAgranel == "true" || objProd.isAgranel === true) && arrayUMV && arrayUMV.length > 0){
								$scope.sendTPVPsus(objProduct,arrayUMV);
						}else{
								//SE AGREGA REGISTRO PARA CONTROLAR SINCRONIZACION DESDE EL SERVIDOR
								var inventory ={};
								inventory.type="existencia";
								inventory.timeStamp=fecha;
								inventory.object=objProd;
								inventory.object.NumProdExistencia = 0;

								var objSincronizarExistencia = {
										type:"inventario",
										timestamp: fecha,
										object: JSON.stringify(inventory)
								};
								dbSql.insertRow("Synchronization", objSincronizarExistencia, function () {
										console.log("Inventario listo para la sincronización");
										$scope.sendInventory();
								});
						}
				};
				dbSql.insertRow("Synchronization", objSinc, functionSuccess);
				//refrescar favoritos
				factoryDownload.service5();
		};

$scope.sendTPVPsus = function(objProduct,arrayUMV){
	//Guardar Inventario para sincronizar
	var date=new Date();
	var fecha = date.getFullYear()+"-"+twoDigitNumber(date.getMonth()+1)+"-"+twoDigitNumber(date.getDate())+" "+twoDigitNumber(date.getHours())+":"+twoDigitNumber(date.getMinutes())+":"+twoDigitNumber(date.getSeconds())+"."+date.getMilliseconds();
	var pus =[];
	for (var i = 0; i < arrayUMV.length; i++) {
		var arrayUnidaMedidaSync ={
			id : arrayUMV[i].id,
			idUm :arrayUMV[i].idUM,
			cantidad :arrayUMV[i].cantidad,
			idProducto : arrayUMV[i].idProducto
		};
		pus.push(arrayUnidaMedidaSync);
	}
	var pus_inventory = {};
	pus_inventory.timeStamp = fecha;
	// pus_inventory.alias = infoService.alias;
	pus_inventory.type = "psus";
	pus_inventory.object = {
		"pus":pus
	};
	//Guardar Inventario para sincronizar
	var objSinc = {
		type:"inventario",
					timestamp: fecha,
					object: JSON.stringify(pus_inventory)
	};
	console.log("ObjectSincronice",JSON.stringify(objSinc),objSinc);

	var functionSuccess = function(){
		console.log("Inventario listo para la sincronización");
		$scope.sendInventory();
	};
	dbSql.insertRow("Synchronization", objSinc, functionSuccess);
};

    $('#modal-nuevo-producto').modal('show').on('hidden.bs.modal', function () {
       $rootScope.blockBackkeyDown = false;
    });

	$scope.validateNewProduct = function() {
		console.log("1");
		if($("#modal-nuevo-producto #new_product_name").val()==="") return false;
		console.log("2");
		if($("#modal-nuevo-producto #new_product_sku").val()==="") return false;
		console.log("3");
		if($("#modal-nuevo-producto #new_product_quantity").val()==="") return false;
		console.log("4");
		if($("#modal-nuevo-producto #new_product_buy_price").val()==="" || $("#modal-nuevo-producto #new_product_buy_price").val()=="0.0" || $("#modal-nuevo-producto #new_product_buy_price").val()=="0") return false;
		console.log("5");
		if($("#modal-nuevo-producto #new_product_sell_price").val()==="" || $("#modal-nuevo-producto #new_product_sell_price").val()=="0.0" || $("#modal-nuevo-producto #new_product_buy_price").val()=="0") return false;
		console.log("6");
		if(parseFloat($("#modal-nuevo-producto #new_product_buy_price").val()) > parseFloat($("#modal-nuevo-producto #new_product_sell_price").val())) return false;
		console.log("9");

		return true;
	};

	$scope.search = "off";
	$scope.searchWord = "";

	// var storeImages = cordova.file.dataDirectory;
	// alert(storeImages);

	$rootScope.$on("CallCloseDetalle", function(){
		console.log("CallCloseDetalle");
		//$scope.modalNuevoProductoClose();
		$scope.modalDetalleClose();
	});


	$rootScope.objSearchResult=[];
	$rootScope.objSearchResultSecond=[];
	$rootScope.countCaracterSearch=0;
	$rootScope.msgRespSearchProd="";
	$rootScope.getScrollHeight = function(){
		// 198px
		$scope.heightScroll = document.body.scrollHeight-55;
	};


	$rootScope.SearchBaseSec = function(){

	     // $scope.barre_search="";

			if(dbSql !==null){

   				   var textSearch = String($rootScope.textSearchProduct).replace(" ", "%");
					$rootScope.msgRespSearchProd="Productos existentes :";
					$rootScope.msgRespSearchProd2="Buscando sugerencias ..."; //¡Sin registros!\nBuscando sugerencias ...
					$scope.$apply();
					var arrayData = ["%"+textSearch+"%","%"+textSearch+"%","%"+textSearch+"%"];

					$scope.barre_search = $scope.barre_search.substring(0,$scope.barre_search.length - 1);
					console.log("supprimer row",$scope.barre_search);

					var functionSuccessSecond= function(tx2, rs2) {
						if(rs2.rows.length>0){
							for (var i = 0; i < rs2.rows.length; i++) {
								$rootScope.objSearchResultSecond.push(rs2.rows.item(i));

			    				if (!$scope.$$phase) $scope.$apply();
				            }

				            // console.log("$rootScope.objSearchResultSecond",$rootScope.objSearchResultSecond);
				            $rootScope.msgRespSearchProd2="Las sugerencias son:";//¡Buscando!\nLas sugerencias son:
				            $scope.$apply();
				            $rootScope.getScrollHeight();
				        }else{
				        	$rootScope.msgRespSearchProd2="¡Sin registros!";//¡Sin registros!
				        	$rootScope.objSearchResultSecond=[];
				        	$scope.$apply();
				        }
			        };
			       var sqlTem = "SELECT pro.*, plug.precioVenta as precioVentaSugerido, plug.precioCompra as precioCompraSugerido FROM tb_productos pro LEFT join (SELECT * FROM tb_plug_and_sell GROUP BY idProd) plug on (pro.id = plug.idProd) WHERE (REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(pro.nombre),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') like REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(?),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') or REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(pro.descripcion),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') like REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(?),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') or pro.codigoBarras like ?) AND pro.codigoBarras  not in ("+$scope.barre_search+") LIMIT 70;";
                     console.log("sqlTem",sqlTem);
			       dbSql.makeInDB(sqlTem,arrayData,functionSuccessSecond);
		    }
	};


	$rootScope.searchProduct = function() {
		$rootScope.countCaracterSearch++;
		setTimeout(function(){
				$rootScope.countCaracterSearch--;
				if($rootScope.countCaracterSearch<1){
				$rootScope.objSearchResult=[];
				$rootScope.objSearchResultSecond=[];
				if(String($rootScope.textSearchProduct)!=="" && String($rootScope.textSearchProduct).length>2){
					$rootScope.respSearchProductShow = true;
					if (dbSql !== null) {
							$rootScope.msgRespSearchProd="Buscando ...";
							$scope.$apply();
							$rootScope.searchGeneral ="";
							var textSearch = String($rootScope.textSearchProduct).replace(" ", "%");
							var arrayData = ["%"+textSearch+"%","%"+textSearch+"%","%"+textSearch+"%"];

							// var arrayData = ["%"+$rootScope.textSearchProduct+"%","%"+$rootScope.textSearchProduct+"%","%"+$rootScope.textSearchProduct+"%"];
							var functionSuccess= function(tx, rs) {
								$rootScope.msgRespSearchProd="";

								$scope.barre_search="";
								if(rs.rows.length>0){

					            	for (var i = 0; i < rs.rows.length; i++) {

										$rootScope.objSearchResult.push(rs.rows.item(i));


										$scope.barre_search+="'"+rs.rows.item(i).codigoBarras+"',";
										console.log("$scope.barre_search",$scope.barre_search);

										console.log("searchGeneral",$rootScope.searchGeneral);


					    				if (!$scope.$$phase) $scope.$apply();
						            }
									$rootScope.searchGeneral = $rootScope.objSearchResult + $rootScope.SearchBaseSec();

								}else{
									$rootScope.SearchBaseSec();
									$rootScope.msgRespSearchProd="¡Sin registros!";//¡Sin registros!

									$scope.$apply();

									if(dbSql !== null){
											$rootScope.msgRespSearchProd="¡Sin registros!\nBuscando sugerencias ...";
											$scope.$apply();
										var functionSuccessSecond= function(tx2, rs2) {
											if(rs2.rows.length>0){
												for (var i = 0; i < rs2.rows.length; i++) {
													$rootScope.objSearchResultSecond.push(rs2.rows.item(i));

								    				if (!$scope.$$phase) $scope.$apply();
									            }
									            $rootScope.msgRespSearchProd="¡Sin registros!\nLas sugerencias son:";
									            $scope.$apply();
									            $rootScope.getScrollHeight();
									        }else{
									        	$rootScope.msgRespSearchProd="¡Sin registros!";
									        	$scope.$apply();
									        	// $rootScope.getScrollHeight();
									        }
								        };
								        dbSql.makeInDB("SELECT * FROM tb_productos WHERE REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(nombre),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') like REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(?),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') or REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(descripcion),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') like REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(?),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') or codigoBarras like ? LIMIT 70",arrayData,functionSuccessSecond);
									}
									// else{//No se cargo la BD secundaria
					    // 				if($rootScope.networkStatusConnection != "none"){//Tiene conexión a internet??
					    // 					$scope.searchProductWithService();
									// 	}//Fin if sin inte
									// }//Fin else

								}
								if (!$scope.$$phase) $scope.$apply();
					        };
						dbSql.makeInDB("SELECT * FROM tb_inventario WHERE REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(nombre),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') like REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(?),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') or REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(descripcion),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') like REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(?),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') or codigoBarras like ?",arrayData,functionSuccess);
					}
				}else{
					$rootScope.msgRespSearchProd="";
					//$rootScope.textSearchProduct="";
					$rootScope.respSearchProductShow = false;

					$scope.$apply();
					$rootScope.$apply();
				}
			}
			$rootScope.getScrollHeight();
		}, 1500);
	};

	$scope.searchForProducts = function(searchWord){

			if (searchWord !== "" && searchWord !== null) {
						if ($scope.productos.length > 0) {

									var searchResults = searchFor(searchWord, $scope.productos);
									if (searchResults.length > 0) {
										alert("Resultados para " + searchWord + ":\n\n" + JSON.stringify(searchResults));
									} else {
										alert("No hay resultados para " + searchWord + ".");
									}

						} else {
							alert("No hay productos para buscar.");
						}
			} else {
				alert("Selecciona una coincidencia de búsqueda.");
			}
	};

	$rootScope.buscar = function() {
		if($scope.search == "off"){
			$("#search-pop").show(function(){$("#search-pop").slideDown( "slow" );});
			$scope.search="on";
		}else{
			$("#search-pop").hide(function(){$("#search-pop").slideUp( "slow" );});
			$scope.search="off";
		}
	};

	//Hide Sidebar
	$(".sidebar-right").removeClass("sidebar-open");

	$scope.units = Array();
	$scope.categories = Array();
	$scope.units_Granel = [];
	 /**
     * Obtiene todas las unidades de medida.
     */
	$scope.getUnits=function(){
		if(dbSql !== null){
			$scope.units = [];

			$scope.units_Granel = [];


			var arrayColumns=["*"];

			var condition="unb = 1";
			var condition2="ung = 1";

			var arrayData = [];
			if(condition){
				var functionSuccess= function(tx, rs) {

	            for (var i = 0; i < rs.rows.length; i++) {

					$scope.units.push(rs.rows.item(i));
	            }
	            console.log("$scope.units",$scope.units);
    			if (!$scope.$$phase) $scope.$apply();// try{$scope.$apply();}catch(err){}
	        };

			dbSql.selectRows("tb_unidad_medida", arrayColumns, condition, arrayData, functionSuccess);


			}if(condition2){

				var functionSuccess2= function(tx, rs) {

		            for (var i = 0; i < rs.rows.length; i++) {

						$scope.units_Granel.push(rs.rows.item(i));
		            }
		            console.log("$scope.units_Granel",$scope.units_Granel);
	    			if (!$scope.$$phase) $scope.$apply();// try{$scope.$apply();}catch(err){}
		        };

			dbSql.selectRows("tb_unidad_medida", arrayColumns, condition2, arrayData, functionSuccess2);

			}


		}
	};

	document.addEventListener("deviceready", inventarioReady, false);


	function inventarioReady(){

		setTimeout(function()
		 {
			$("input").focus(function(){
				if (this.value == '0') {this.value = '';}
				if (this.value == '0.0') {this.value = '';}
			});
		}, 10000);

		$rootScope.textSearchProduct="";

		// $scope.getCategories(true);//TODO Preguntar si va y en donde
		$scope.getUnits();//TODO Preguntar si va y en donde

		dev_width = screen.width;
		dev_height = screen.height;
		var parent_container_height = dev_height - 85;
		$(".general-container").height(parent_container_height);
		$(".general-container").css("overflow-y", "scroll");
		$(".general-container").css("overflow-x", "hidden");
        window.addEventListener("orientationchange", function orientationChange(e) {
         var orientation="portrait";
         if(window.orientation == -90 || window.orientation == 90){
	        orientation = "landscape";
	   	 	//$(".general-container").height(dev_width - 80);
         }else{
		 	//$(".general-container").height(dev_height - 80);
         }
         dev_height = screen.height;
         console.log("container",dev_height);
         $(".general-container").height(dev_height - 85);
     	}, true);



     	$scope.processCode=function(data,fromModal){
     		if(!(typeof fromModal=="undefined"||fromModal===null||fromModal===false)&&data===null){
     			data=$scope.prodNuevo.SKU;
     		}else if(data===""){
     			return;
     		}else if(typeof data=="undefined"){
     			return;
     		}

     		console.log("Ajuste inventario barcode",data);

     		var functionError = function(tx, err) {
     			console.log("ERROR",tx);
     			console.log("ERROR",err);
				alert("Ocurrio un error al obtener el producto");
	        };

	        var functionSuccess2= function(tx, rs) {
				if(rs.rows.length>0){
					for (var i = 0; i < rs.rows.length; i++) {
			            var producto = rs.rows.item(i);
			            console.log("inventario busqueda2",producto);
		    			///////////
		    			//llenar campos
		    			//////////
		    			//$("#new_product_name").val(producto.nombre);//nombre
		    			$scope.prodNuevo.nombre=$scope.prodNuevo.nombre===""?producto.nombre:$scope.prodNuevo.nombre;
		    			if(parseFloat(producto.precioCompra)===0&&$scope.prodNuevo.preciocompra===""){
		    				//$("#new_product_buy_price").val(producto.precioCompra);
		    				$scope.prodNuevo.preciocompra=producto.precioCompra;
		    			}//precioCompra !=0
		    			if(parseFloat(producto.precioVenta)===0&&$scope.prodNuevo.precioventa===""){
		    				$scope.prodNuevo.precioventa=producto.precioVenta;
		    				//$("#new_product_sell_price").val(producto.precioSugerido);
		    			}//precioSugerido !=0
		    			$scope.prodNuevo.unidadMedida=$scope.prodNuevo.unidadMedida+""=="0"?producto.idUnidadDeMedida+"":$scope.prodNuevo.unidadMedida+"";

		    			$scope.$apply();
			        }
				}else{//Buscar en el servidor VM
					if($rootScope.networkStatusConnection){//Tiene conexión a internet??
						var failFunction = function(msg){
							console.log("Error en la consulta del servidor: ",msg);
							$scope.messageShow(msg);
						};
						var fSuccessEnInventario = function(producto){

			    			$scope.prodNuevo.nombre=$scope.prodNuevo.nombre===""?producto.nombre:$scope.prodNuevo.nombre;
			    			if(parseFloat(producto.precioCompra)===0&&$scope.prodNuevo.preciocompra===""){
			    				$scope.prodNuevo.preciocompra=producto.precioCompra;
			    			}
			    			if(parseFloat(producto.precioVenta)===0&&$scope.prodNuevo.precioventa===""){
			    				$scope.prodNuevo.precioventa=producto.precioVenta;
			    			}
			    			$scope.prodNuevo.unidadMedida=$scope.prodNuevo.unidadMedida+""==="0"?producto.idUnidadDeMedida+"":$scope.prodNuevo.unidadMedida+"";



			    			$scope.$apply();
						};
    					// $scope.searchProductWithService(data.trim(), null, failFunction, fSuccessEnInventario);
    					$scope.searchProductWithService(data, null, failFunction, fSuccessEnInventario);
					}//Fin if sin inte
				}
	        };

     		var functionSuccess= function(tx, rs) {
				if(rs.rows.length>0){
					for (var i = 0; i < rs.rows.length; i++) {
			            var producto = $scope.setObjectProductInventory(rs.rows.item(i));
			            console.log("inventario busqueda",producto);
			            //if(!(typeof fromModal=="undefined"||fromModal==null||fromModal===false)){
			            	//$scope.modalNuevoProductoClose();
			            //},

									$scope.editarProducto = producto;
									$scope.$apply();

		    			$scope.detalleProducto(producto);
			        }
				}else{
					if(dbSql){
						dbSql.selectRows("tb_productos", ["*"], "codigoBarras=?", [data], functionSuccess2, functionError);

						if(typeof fromModal=="undefined"||fromModal===null||fromModal===false){
							$rootScope.blockBackkeyDown = true;
							$rootScope.blockBackkeyDownAccion =6;
							$scope.modalNuevoProducto();
						}


						//$("#new_product_sku").val(data);//TODO asignar sku data
						$scope.prodNuevo.SKU=data;
						$scope.$apply();
					}

				}
	        };

			if (data !== null && data !== undefined && data !== "") {
     			dbSql.selectRows("tb_inventario", ["*"], "codigoBarras=?", [data], functionSuccess, functionError);
			} else {
				console.log('empty data');
			}

     };

    /**
	*	Buscar producto en el servidor
	**/
	$scope.searchProductWithService = function(sku, name, failFunction, funcitonSuccess){
		$scope.messageShow(" <strong>¡Buscando..!</strong> Se esta buscando producto en el servidor VM.");
		var functionParam = function(param){

			var checksum = getChecksum();
			var textSku = "";
			if(sku){
				textSku = sku;
			}
			var textName = "";
			if(name){
				textName = name;
			}
			var xml = "<?xml version='1.0' encoding='UTF-8' ?>"+
						"<buscaProducto type=\"VPP\" idTransSwitch=\""+generateIdTransaction(infoService.idUsuarioOrigen)+"\" idUsuarioOrigen=\""+infoService.idUsuarioOrigen+"\" aliasUsuarioOrigen=\""+infoService.alias+"\" idTipoPago=\"5\"  idTiendaVM=\""+idTienda+"\" >"+
							"<upc>"+textSku+"</upc>"+
							"<nombre>"+textName+"</nombre>"+
						"</buscaProducto>";
			console.log("xml",xml);
			var cont = {
				"tienda":parseInt(infoService.idTienda),
				"msg":xml
			};
			var infoObject = {};
				infoObject.param = param;
				infoObject.checksum = checksum;
				infoObject.failFunction = failFunction;
			var fSuccess = function(contEncripter, info){
				var request = {"request":
									{
										 "param" : info.param,
										 "cont" : contEncripter,
										 "checksum": info.checksum,
									 	 "@xmlns":"http://xml.netbeans.org/schema/entryAppD00TranslSchema"
									 }
								};
				console.log("request",request);
				var successTransaction = function(respService){
					console.log("respService",respService);
					var x2js = new X2JS();
					var objService = JSON.parse(x2js.xml_str2json(respService).response);
					if(objService.response.error && objService.response.error != "false"){
						// $scope.messageShow("¡Error "+objService.response.idError+"! "+objService.response.descripcionError);
						info.failFunction("¡Error "+objService.response.idError+"! "+objService.response.descripcionError);
					}else{
						/* Desencriptar */
						var fSuccessD = function(respMsgDese, infoD){
							var respXml = respMsgDese;
							var registroResp = x2js.xml_str2json(respXml).productos;
							console.log("registroResp",JSON.stringify(registroResp));
							if(registroResp.__text !== "BAD"){
								var arrayRows = null;
								if(Array.isArray(registroResp.P))
									arrayRows = registroResp.P;
								else
									arrayRows = new Array(registroResp.P);

								// for (
								var i = 0;
								// i < arrayRows.length; i++) {
									arrayData = arrayRows[i].split("|");

									var objProduct = {};
										objProduct.id = arrayData[1];
									    objProduct.nombre = arrayData[3];
									    objProduct.descripcion = arrayData[4];
									    objProduct.codigoBarras = arrayData[2];
									   	objProduct.numProdExistencia = 0;
									    objProduct.precioCompra = 0;
									    objProduct.precioVenta = 0;
										// objProduct.profit = 0;
									    objProduct.rotacion = parseFloat(0);
									    objProduct.favorito = "false";
									    objProduct.isAgranel = false;
									    objProduct.path = "";//storeImages+urlImage;
									    // objProduct.currentMeasure = 3;//Piezas
									    objProduct.idSubcategoria = 54;//Otros
									    // objProduct.bigImagePath = "";
									    objProduct.pathSmallBitmap = "";
								    console.log("objProduct Nuvo ",objProduct);
									funcitonSuccess(objProduct);
								// }
							}else{ //fin if __text
								// $scope.messageShow("<strong>Nota: </strong> No se encontro ningun producto.");
								info.failFunction("<strong>Nota: </strong> No se encontro ningun producto.");
							}
						};	//Fin fSuccessD
						desencriptarThread(objService.response.msg,fSuccessD, info.failFunction, null, objService.response.checksum, infoService.key);

					}//fin else error
				};
				servicioPOST("transaccion","request="+JSON.stringify(request),successTransaction,info.failFunction,"Buscando producto en el servidor desde inventario");
			};// fSuccess
			encriptarThread(JSON.stringify(cont),fSuccess, failFunction, infoObject, checksum, infoService.key);
		}; //FIn function param
		getNewParamServiceThread(failFunction, functionParam);
	};

      //Metodo que se dispara al escanear un producto
      $rootScope.buscarProductoEscaneado = function(codigoDeBarras){
          $scope.processCode(codigoDeBarras,false);
      };

			$scope.selectedObjectAction = function (selectedObject,isNew) {
		      $scope.processCode(selectedObject.codigoBarras,false);
		  }

		/**
		 * Escanea un código de barras y desencadena el proceso de búsqueda del producto.
		*/
		$rootScope.scanCode = function(fromModal) {
			cordova.plugins.diagnostic.requestCameraAuthorization(function(status){
				if(!(fromModal===undefined || fromModal===null)){
					fromModal=false;
				}

				$rootScope.blockBackkeyDown = true;
				$rootScope.blockBackkeyDownAccion = 0;
				
				var paramScanCode = {};
                paramScanCode.continuousMode = false;
                paramScanCode.isActiveScandit = ($scope.configuracionesGlobales && $scope.configuracionesGlobales.scandit)? true : false;
                
				$scanCB.scanCode(function(resp){
					$scope.processCode(resp, fromModal);
					setTimeout(function () {
						if ($("#modal-nuevo-producto").css("display") == "block") {
							$rootScope.blockBackkeyDown = true;
							$rootScope.blockBackkeyDownAccion = 6;
						} else {
							$rootScope.blockBackkeyDown = false;
							$rootScope.blockBackkeyDownAccion = 0;
						}
						console.log("SCANEANDO BLOCK", $rootScope.blockBackkeyDown);
						console.log("SCANEANDO ACCION", $rootScope.blockBackkeyDownAccion);
					}, 1000);
                },function(){
                    $scope.errorShow(" <strong>¡Ups!</strong> No fue posible leer el código de barras.");
				}, paramScanCode);

			}, function(error){
			    $scope.messageShow("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > AppD00 > Permisos.");
			});
		};

        $("#product_detail_name").keyup(function(e){
        	if (e.keyCode == 13){
        		$("#product_detail_buy_price").focus();
        	}
        });


	}

	$rootScope.direccion = $location.path();

	$scope.cantidadExistencia = 15;

	$scope.cantidadAgregar = 0;
	$scope.cantidadDetalle = 0;
	$scope.flag = 0;
	$scope.flag2 = false;
	$scope.contador = 0;
	$scope.prodNuevo = {};
	$scope.ordenar = "-existencia";

	$scope.ordenarExistencia = function(){
		var products = $scope.productos;
		var ordered = _.sortBy(products, 'stock');
		$scope.productos = ordered;
	};

	$scope.ordenarGanancia = function(){
		var products = $scope.productos;
		var ordered = _.sortBy(products, 'profit');
		$scope.productos = ordered;
	};

	$scope.ordenarInventario=function(more){
		return;
	};

	$rootScope.$on("rootOrdenarInventario", function(event, variableMore){
		console.log("rootOrdenarInventario");
		$scope.ordenarInventario(variableMore);
    });



$scope.reset2 = function() {
	$scope.prodNuevo  = {};

	$scope.$apply();
};

//validacion de los combos nuevo producto y granel
$scope.Validation_product=function(){

	if(!$scope.prodNuevo.SKU || $scope.prodNuevo.SKU==="") return false;
 	console.log("code barre",$scope.prodNuevo.SKU);

 	if(!$scope.prodNuevo.nombre || $scope.prodNuevo.nombre==="") return false;
	 console.log("nombre del producto",$scope.prodNuevo.nombre);

	if(!$scope.prodNuevo.distribudor || $scope.prodNuevo.distribudor==="") return false;
	       console.log("distribudor",$scope.prodNuevo.distribudor);

	if(!$scope.prodNuevo.preciocompra || $scope.prodNuevo.preciocompra==="") return false;
       console.log("PRECIO DE COMPRAS",$scope.prodNuevo.preciocompra);

    if(!$scope.prodNuevo.precioventa || $scope.prodNuevo.precioventa==="") return false;
       console.log("PRECIO DE VENTA",$scope.prodNuevo.precioventa);


    if(!$scope.prodNuevo.cantidad || $scope.prodNuevo.cantidad==="") return false;


	if($scope.prodNuevo.isAgranel === true){


		if(!$scope.prodNuevo.unidadMedida || $scope.prodNuevo.unidadMedida==="") return false;
	      console.log("unidad de medida",$scope.prodNuevo.unidadMedida);


	     if(!$scope.prodNuevo.cantidad || $scope.prodNuevo.cantidad==="") return false;
	     console.log("Cantidad",$scope.prodNuevo.cantidad );

	}

	 return true;
};

	$scope.fillFieldsDetail = function(productData){

		$scope.productoAnterior=$.extend(true,{},productData);

		// var resultCatDetailArray = findAndShow(productData.idSubcategoria, $scope.categories);
		// var resultMesureDetailArray = findAndShowUnit(parseInt(productData.idUnidadDeMedida), $scope.units);//TODO
		var stockCalculated = productData.numProdExistencia;
		if(productData.isAgranel === "true" || productData.isAgranel === true){
			stockCalculated = parseFloat(productData.numProdExistencia) / 1000;

			$("#product_detail_unitMeasure").empty();
			var obtenerUnidadMedida=function(tx,rs){
				if(rs.rows.length>0){
					$("#product_detail_unitMeasure").append("("+rs.rows.item(0).descripcion+")");
				}
			};
			dbSql.makeInDB(
				'SELECT tb_unidad_medida.descripcion FROM tb_unidad_medida LEFT JOIN tb_granel_salida_vm ON tb_unidad_medida.id = idUM WHERE idProducto=? ORDER BY tb_granel_salida_vm.id LIMIT 1',
				[productData.id],obtenerUnidadMedida);
		}

		//alert("fill fields" + JSON.stringify(resultCatDetailArray));

		$("#detail_favorite").removeClass("btn-warning");

		$("#product_detail_id").text(productData.id);
		$("#product_detail_name").val(productData.nombre);
		$("#product_detail_name").text(productData.nombre);
		$("#product_detail_buy_price").val(productData.precioCompra);
		$("#product_detail_sell_price").val(productData.precioVenta);
		$("#product_detail_profit").text(parseFloat(parseFloat(productData.precioVenta)-parseFloat(productData.precioCompra)));
		//$("#product_detail_distributor").text(productData.);
		$("#product_detail_rotation").text("Vendes " + productData.rotacion + " a la semana");
		$("#product_detail_stock").val(stockCalculated);
		$scope.detalle.existencia=stockCalculated;
		$("#product_detail_bulk").val(productData.isAgranel);
		$("#detail_product_favorite").text(productData.favorito);

		$("#img_product_modal").attr('src',productData.path);
		$("#product_detail_name").addClass("inhabilitado");

		console.log("inventario",productData);
		if(productData.favorito=="true"){
			$("#detail_favorite").addClass("btn-warning");
			$("#detail_favorite").removeClass("btn-default");
		}else{
			$("#detail_favorite").addClass("btn-default");
			$("#detail_favorite").removeClass("btn-warning");
		}


		if(productData.favorito === true){
			$("#detail_favorite").addClass("btn-warning");
		}
	};

	$scope.editarNombreProducto=function(){
		$("#product_detail_name").removeClass("inhabilitado");
	};

	$scope.fillFieldsAdd = function(productData){
		$("#new_product_id").text(productData.id);
		$("#new_product_name").val(productData.nombre);
		$("#new_product_sku").val(productData.codigoBarras);
		$("#new_product_buy_price").val(productData.precioCompra);//modePrice
		$("#new_product_sell_price").val(productData.precioVenta);//suggestedPrice
	};

	$scope.cleanFields = function(){
		$("#new_product_id").text("");
		$("#new_product_id").text("");
		$("#new_product_name").val("");
		$("#new_product_sku").val("");
		$("#new_product_quantity").val("");
		$("#new_product_buy_price").val("");
		$("#new_product_sell_price").val("");
		$("#new_product_unit").val("");
		$("#new_product_category").val("");
	};

	$scope.cleanDetailFields = function(){
		$("#new_product_id").text("");
		$("#new_product_id").text("");
		$("#new_product_name").val("");
		$("#new_product_sku").val("");
		$("#new_product_quantity").val("");
		$("#new_product_buy_price").val("");
		$("#new_product_sell_price").val("");
		$("#new_product_unit").val("");
		$("#new_product_category").val("");
		$("#new_product_unit").val("");
	};

    $scope.resetFlag = function() {
		$scope.flag = 0;
	};

	$scope.modalEntrada = function() {
		$("#modal-entrada").modal('show');
	};

	$scope.modalEntradaClose = function() {
		$("#modal-entrada").modal('hide');
	};

	$scope.modalEntradaAceptar = function() {
		$("#modal-entrada-aceptar").modal('show');
	};

	$scope.modalEntradaAceptarClose = function() {
		$("#modal-entrada-aceptar").modal('hide');
	};

	$scope.modalTransferenciaExitosa = function() {
		$("#modal-transferencia-exitosa").modal('show');
	};

	$scope.modalTransferenciaExitosaClose = function() {
		$("#modal-transferencia-exitosa").modal('hide');
	};

	$scope.bndActiveButtomSave = false;

	$scope.modalDetalle = function() {
		$scope.bndActiveButtomSave = false;
		if (!$scope.$$phase) $scope.$apply();
		$("#modal-detalle").modal('show');
	};

	$scope.changeValueByButtomActive = function(){
		$scope.bndActiveButtomSave = true;
		if (!$scope.$$phase) $scope.$apply();
	};

	$scope.modalDetalleClose = function() {

		$("#modal-detalle").modal('hide');

		console.log("MODAL REM VAR");
		$rootScope.blockBackkeyDown = false;
		$rootScope.blockBackkeyDownAccion = 0;

		$("#detail_favorite").removeClass("btn-warning");

		$("#product_detail_id").text("");
		$("#product_detail_id").text("");
		$("#product_detail_name").text("");
		$("#product_detail_name").val("");
		$("#product_detail_buy_price").val("");
		$("#product_detail_bulk").val("");
		$("#product_detail_sell_price").val("");
		$("#product_detail_profit").text("");
		$("#product_detail_rotation").text("");
		$("#product_detail_stock").val("");
		$("#detail_product_favorite").text("");

		$('#first_detail_measurement').val("");
		$('#first_detail_measurement').text("");

		$('#first_detail_category').val("");
		$('#first_detail_category').text("");

		$rootScope.objSearchResult=[];
		$rootScope.objSearchResultSecond=[];
    	$rootScope.msgRespSearchProd="";
		$rootScope.textSearchProduct="";
		$rootScope.respSearchProductShow = false;
		$rootScope.$apply();

		return;

	};

	$scope.modalLista = function() {
        //$("#mp-pusher").removeAttr( 'style' );

		$("#modal-lista").modal('show');
	};

	$scope.modalListaClose = function() {
		$("#modal-lista").modal('hide');
	    //$("#mp-pusher").removeAttr( 'style' );

    };

	$scope.modalEntradaLista = function() {
        //$("#mp-pusher").removeAttr( 'style' );

		$("#modal-entrada-lista").modal('show');
	};

	$scope.modalEntradaListaClose = function() {
		$("#modal-entrada-lista").modal('hide');
        //$("#mp-pusher").removeAttr( 'style' );

	};

	$scope.modalNuevoProducto = function() {
		alert("Este producto no se encuentra en tu inventario, agregalo en productos.");
	};

	$scope.productos = Array();


	/**
	* Generar Objeto de un Producto
	**/
	var storeImages = cordova.file.dataDirectory;

	$scope.setObjectProductInventory = function(items){

		var value = {
		    "quantity": 1,
			"idUnidadDeMedida":items.idUnidadDeMedida,
			"idSubcategoria":items.idSubcategoria,
			"id": items.id,
    		// "_id": items._id,
		    "precioVenta": parseFloat(items.precioVenta),
		    "precioCompra": parseFloat(items.precioCompra),
		    "rotacion": items.rotacion,
		    "nombre": items.nombre,
		    "codigoBarras": items.codigoBarras,
		    "numProdExistencia": parseInt(items.numProdExistencia),
		    "favorito": items.favorito,
			"profit": parseFloat(parseFloat(items.precioVenta)-parseFloat(items.precioCompra)),
		    "isAgranel": (items.isAgranel == "true"),
		    "forzarPrecio": (String(items.forzarPrecio) == "true"),
		    "path": storeImages+items.pathSmallBitmap,//path//doc.rsc.path
		    "newProduct":items.newProduct
    	};
    	return value;
	}
	//TODO
	// $scope.ordenarInventario(false);

	$scope.detalleIndex;

	$scope.productEditPriceBloqued=false;
	// Muestra el detalle del producto, espera un objeto producto
	$scope.detalleProducto = function(producto,index) {
	    //$("#mp-pusher").removeAttr( 'style' );
    	console.log("==>MODAL ASIG VAR producto",producto);
	    $scope.productEditPriceBloqued=(String(producto.forzarPrecio)=="true");
		var imageSearch = producto.path.replace(storeImages, "");
		factoryDownload.service4(imageSearch);
		$rootScope.blockBackkeyDown = true;
		$rootScope.blockBackkeyDownAccion = 6;



		$scope.detalle = producto;
		$scope.detalleIndex=index;
		//alert(JSON.stringify(producto));
		$scope.modalDetalle();
	    $scope.fillFieldsDetail(producto);



	};

	$scope.entradaProducto = function(producto) {
		$scope.entrada = producto;
		$scope.modalEntrada();
	}

	$scope.aceptarEntrada = function() {
		$scope.modalEntradaAceptar();
		$scope.modalEntradaClose();
	}

	$scope.cambiarExistencia=function(valor){
		var nuevoValor=parseFloat($("#product_detail_stock").val())+valor;
		if(valor*valor<1){
			nuevoValor=nuevoValor.toFixed(3);
		}

		if(nuevoValor>=0){
 			$("#product_detail_stock").val(nuevoValor);
		}else{
			nuevoValor=0;
			$("#product_detail_stock").val(nuevoValor);
		}
	};

	$scope.validateAcutalizarDetalle = function(){
		if($("#product_detail_sell_price").val() == "" || $("#product_detail_sell_price").val() == 0) return false;
		if($("#product_detail_buy_price").val() == "" || $("#product_detail_buy_price").val() == 0) return false;
		if($("#product_detail_stock").val() == "")return false;
		if($("#product_detail_stock").val() < 0) return false;
		if(parseFloat($("#product_detail_sell_price").val()) <= 0) return false;
    	if(parseFloat($("#product_detail_buy_price").val())  <= 0 ) return false;
		if(parseFloat($("#product_detail_sell_price").val()) < parseFloat($("#product_detail_buy_price").val())){
			return false
		}

		return true
	}

		$scope.actualizarDetalle = function(){
				var salePrice=parseFloat($("#product_detail_sell_price").val());
				var buyPrice=parseFloat($("#product_detail_buy_price").val());
				var stockCalculated = parseFloat($("#product_detail_stock").val());

				if($scope.validateAcutalizarDetalle()){

						var data={
								precioVenta:salePrice,
								precioCompra:buyPrice,
						};

						var condition="id=?";
						var arrayCondition=[$("#product_detail_id").text()];

						var functionSuccess= function(tx, rs) {
								if(rs.rows.length>0){
				   					$scope.sendTPVInventory(rs.rows.item(0));
								}
						};

						var fSuccess=function(){//TODO
								try{
										console.log("actualizarDetalle");

										var antes=$.extend(true,{},$scope.productoAnterior);
										var despues=$.extend(true,{},data);
										guardarAjusteEnFirebase(antes,despues);

										dbSql.makeInDB("SELECT * FROM tb_inventario WHERE id=? ",arrayCondition,functionSuccess);

										if(!$scope.detalleIndex){
												for (var i = 0; i < $scope.productos.length; i++) {
														if($scope.productos[i].nombre == data.nombre){
																$scope.detalleIndex = i;
														}
												}
										}

										console.log("inventario index",$scope.detalleIndex);
										console.log("inventario productos",$scope.productos);

										$scope.productos[$scope.detalleIndex].precioCompra=data.precioCompra;
										$scope.productos[$scope.detalleIndex].precioVenta=data.precioVenta;
										$scope.productos[$scope.detalleIndex].profit=parseFloat(parseFloat(data.precioVenta)-parseFloat(data.precioCompra));
										$scope.productos[$scope.detalleIndex].numProdExistencia=data.numProdExistencia;
										$scope.productos[$scope.detalleIndex].favorito=data.favorito;
										$scope.productos[$scope.detalleIndex].nombre=data.nombre;

										guardarAjusteEnFirebase($scope.productos[$scope.detalleIndex]);

								}catch(err){
										console.log(err);
								}
								$scope.$apply();
								$scope.modalDetalleClose();
						};

						dbSql.updateRows("tb_inventario", data, condition, arrayCondition,fSuccess);
				}else{
						// if(salePrice >= buyPrice){
						if(parseFloat(buyPrice) != "NaN" &&  parseFloat(salePrice) != "NaN" && parseFloat(buyPrice) > parseFloat(salePrice)){
								$scope.messageShow(" <strong>¡Ups!</strong> El precio de Compra no puede ser mayor que el precio de Venta.");
						}else if(parseFloat(buyPrice)==0 || parseFloat(salePrice) ==0){
								$scope.messageShow(" <strong>¡Ups!</strong> El precio de Compra ni el precio de Venta pueden ser 0.");
						}else if(stockCalculated<0){
            		$scope.messageShow(" <strong>¡Ups!</strong> Cantidad en existencia inválido");
          	}else if(parseFloat(buyPrice) != "NaN" &&  parseFloat(salePrice) != "NaN" &&(parseFloat(buyPrice) <= 0 || parseFloat(salePrice) <= 0)){
            		$scope.messageShow(" <strong>¡Ups!</strong> Precio inválido");
            }else{
								$scope.messageShow(" <strong>¡Ups!</strong> Es necesario llenar todos los campos.");
						}
				}
		};

//TODO
function guardarAjusteEnFirebase(antes,despues){
	console.log("!guardarAjusteEnFirebase");

	var dateFormatted = new Date();
	var m = dateFormatted.getMonth();
	m++;
	m = m < 10 ? "0" + m : m;
	var d = dateFormatted.getDate() < 10 ? "0" + dateFormatted.getDate() : dateFormatted.getDate();
	var min=dateFormatted.getMinutes() < 10 ? "0" + dateFormatted.getMinutes() : dateFormatted.getMinutes();
	var s = dateFormatted.getSeconds() < 10 ? "0" + dateFormatted.getSeconds() : dateFormatted.getSeconds();
	var dateString = dateFormatted.getUTCFullYear() + "-" + m + "-" + d+" "+dateFormatted.getHours()+":"+min+":"+s;

	var ajuste={
		fechaHora:dateString,
		antes:antes,
		despues:despues
	};

	var newKey = firebase.database().ref("Tiendas/"+idTienda).child('ajustesInventario').push().key;
	firebase.database().ref("Tiendas/"+idTienda+"/ajustesInventario/"+newKey).set(ajuste);

	$("#ajustesToast").fadeIn();
	setTimeout(function(){
		 $("#ajustesToast").fadeOut();
	}, 3000);
};

$scope.rows_granel =[];


$scope.counter=0;

   $scope.addRow = function() {

   	if($("#cantidad").val() && $("#granel_select").val()){

   		var idUM = $("#granel_select").val();
		var Sel = $("#granel_select option:selected").text();
		$("#granel_select option:selected").hide();
		$("#granel_select").val("");



		$scope.rows_granel.push({id:idUM, cantidad:$scope.prodNuevo.cantidad_granel,nombre:Sel});

		$("#cantidad").val("");

		console.log("unidadMedida",$scope.rows_granel);
		$scope.counter++;


   	}else{
   		$scope.messageShow(" <strong>¡Ups!</strong> Valide la información de todos los campos.");

   	}



    };


	$scope.Delete_unit= function(nombreRow){

		for(var i = 0; i < $scope.rows_granel.length; i++) {
			console.log("delete row",$scope.rows_granel[i].nombre, "== ",nombreRow);
			if($scope.rows_granel[i].nombre == nombreRow){
				console.log("entro al if");
				$scope.rows_granel.splice(i, 1);
			}
		}
		if (!$scope.$$phase) $scope.$apply();
	};


	$scope.modal_distribudor = function() {
		$("#modal-distributdor").modal('show');


	}

	$scope.modal_distribudorclose = function() {
		$("#modal-distributdor").modal('hide');

	}


	$scope.distribudor ={};
	$scope.selec_distributor=[];


	 $scope.resetDistribudor = function() {
	 $scope.distribudor  = {};
	$scope.$apply();
};


$scope.distribudor_select =function(){



	if(dbSql != null){

						$scope.selec_distributor=[];
						var arrayColumns=["*"];
						var condition="";
						var arrayData = [];

						var functionSuccess= function(tx, rs){

				    			for (var i = 0; i < rs.rows.length; i++){

				    				 $scope.selec_distributor.push(rs.rows.item(i));



				    				 $("#modal-distributdor").modal('hide');

				    				 $scope.resetDistribudor();


				    			}
				    			console.log("$scope.distribudor.nombre",$scope.distribudor.nombre)

				    			$("#select_distribudor option").each(function(){
						 			if($(this).text()==$scope.distribudor.nombre){
						 				$(this).attr("selected",true);


						 			}

						 			console.log("option",$(this).text());
						 		});



				    			if (!$scope.$$phase) $scope.$apply();

				    			console.log("rs",rs);
				    			console.log("selec_distributor",$scope.selec_distributor);

		   				    }
		   				 	  dbSql.selectRows("tb_distribuidor_externo", arrayColumns, condition, arrayData, functionSuccess);
    }
};
$scope.distribudor_select();

//cambiar la unidad de medida

	$scope.unit_gran="";

	   $scope.changeUnit=function(){
	   		if($("#new_product_unit").val()!="" && $("#new_product_unit").val()!=0){
			 	$scope.unit_gran = " ("+$("#new_product_unit option:selected").text()+")";
			 	if($("#new_product_unit option:selected").text() == "litros"){
			 		$scope.rows_granel.push({id:4, cantidad:0.001,nombre:"mililitros"});
			 		$("#granel_select option").each(function(){
			 			if($(this).text()=="mililitros"){
			 				$(this).hide();
			 			}
			 		});
			 	}else{
			 		$scope.Delete_unit("mililitros");
			 		$("#granel_select option").each(function(){
			 			if($(this).text()=="mililitros"){
			 				$(this).show();
			 			}
			 		});
			 	}


			 	if($("#new_product_unit option:selected").text() == "metros"){
			 		$scope.rows_granel.push({id:31, cantidad:0.001,nombre:"centimetros"});
			 		$("#granel_select option").each(function(){
			 			if($(this).text()=="centimetros"){
			 				$(this).hide();
			 			}
			 		});
			 	}else{
			 		$scope.Delete_unit("centimetros");
			 		$("#granel_select option").each(function(){
			 			if($(this).text()=="centimetros"){
			 				$(this).show();
			 			}
			 		});
			 	}

			 	if($("#new_product_unit option:selected").text() == "Kilos"){
			 		$scope.rows_granel.push({id:5, cantidad:0.001,nombre:"gramos"});
			 		$("#granel_select option").each(function(){
			 			if($(this).text()=="gramos"){
			 				$(this).hide();
			 			}
			 		});
			 	}else{
			 		$scope.Delete_unit("gramos");
			 		$("#granel_select option").each(function(){
			 			if($(this).text()=="gramos"){
			 				$(this).show();
			 			}
			 		});
			 	}
	   		}
			else{
				$scope.unit_gran = "";
			}

		  	if (!$scope.$$phase) $scope.$apply();
		};



$scope.changeProductgranel=function(){



	if($("#prod_granel").is(":checked")){

		$scope.prodNuevo.SKU="";

			$("#granel_alt,#U_medida").show();

			var generate = "0000";
			var code =Math.floor((Math.random() * 10000000) + 1);
			var code_barre = generate +(code);
			 // $("#new_product_sku").val(code_barre);
			 $scope.prodNuevo.SKU = code_barre;
			 $("#new_product_sku").attr("disabled","disabled");
	}else{
		//$scope.cleanFields_modal();
	}
	if (!$scope.$$phase) $scope.$apply();
};
    $scope.cleanFields_modal = function() {
        $scope.prodNuevo.distribudor = "";

        $("#granel_alt,#U_medida").hide();
        $("#new_product_unit").val("");
        $("#new_product_sku").val("").removeAttr("disabled");
        $("#cantidad").val("");
        $("#granel_select").val("");

        $("#new_product_sell_price").val("");
        $("#new_product_quantity").val("");
        $("#new_product_buy_price").val("");
        $scope.rows_granel = [];

        if (!$scope.$$phase) $scope.$apply();
    };

	//agregar un nuevo distribudor
	$scope.Add_distributor= function(){

		if($scope.distribudor.nombre && $scope.distribudor.nombre!= ""){

				//Distributor interno
				var Distributor={

				    "nombre": $scope.distribudor.nombre,
				    "activo": 1

				};

				console.log("Distributor",Distributor);

				var functionSuccessInsert = function(){

						$scope.distribudor_select();

					 console.log("Distributor",Distributor);
				}

			dbSql.insertRow("tb_distribuidor_externo",Distributor, functionSuccessInsert);
		}

		else{
			alert("Error no se puedo agregar un distribudor!");
		}

};

	$scope.isFavorite = function(){
		console.log("isFavorite click");
		if($("#detail_favorite").hasClass("btn-default")==true){
			$("#detail_favorite").addClass("btn-warning");
			$("#detail_favorite").removeClass("btn-default");
		}else{
			$("#detail_favorite").removeClass("btn-warning");
			$("#detail_favorite").addClass("btn-default");
		}
	};
});
