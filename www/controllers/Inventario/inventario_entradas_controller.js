var conection = false;
app.controller('entradasInventarioController', function($scope, $parse,$location, $rootScope,factoryDownload,$modalVM,$q, $scanCB){

    $scope.prodNuevo = {};
    $scope.costo=0;
    $scope.piezas=0;

    $scope.openModalDescartar = function(){
   if($('.valorSalidas').length != 0 ){
     dataModal ={
       buttonCloseModal: true,
       blockModal:false,
       title: "DESCARTAR CAMBIOS",
       image: "img/general/modales/icono_eliminar.svg",
       texto: "¿Desea limpiar sus ajustes?",
       activeButtonAcept:true,
       activeButtonCancel:true,
       functionAcept: $scope.clearEntradas,
     }

     $modalVM.confirm(dataModal);
   }
 }

    $scope.clearEntradas = function(){
   clearScreenEntradas();
   $modalVM.close(2);
 }

    $scope.openModalEntradas = function(){
   if($('.valorSalidas').length != 0 ){
     dataModal ={
       buttonCloseModal: true,
       blockModal:false,
       title: "Guardar entradas",
       image: "img/general/modales/icono_eliminar.svg",
       texto: "¿Desea limpiar sus ajustes?",
       activeButtonAcept:true,
       activeButtonCancel:true,
       functionAcept: $scope.generarEntrada,
     }

     $modalVM.confirm(dataModal);
   }
 }

    $scope.generarEntrada = function(){
        validateFormatEntradas();
        $modalVM.close(2);
    }

    $scope.getCostoPiezas=function(busqueda){

   //var query="SELECT SUM(precioCompra*numProdExistencia) AS costo, SUM(numProdExistencia) AS piezas FROM tb_inventario WHERE 1 ";

   var query="SELECT precioCompra,numProdExistencia,isAgranel FROM tb_inventario WHERE 1 ";

   if(typeof busqueda=="undefined" || busqueda ==null  || busqueda==""){

     //TODO FILTRO
     var subcategorias=$("#filtroInventario-categoria option:selected").val();
     var fabricante=$("#filtroInventario-fabricante option:selected").val();
     if(subcategorias!=""){
       query+=" AND idSubcategoria="+subcategorias;
     }
     if(fabricante!=""){
       query+=" AND idFabricante="+fabricante;
     }
   }else{
     query+=" AND upper(codigoBarras) LIKE upper('%"+busqueda+"%') OR upper(nombre) LIKE upper('%"+busqueda+"%') OR upper(descripcion) LIKE upper('%"+busqueda+"%') ";
   }

   var fSuccess=function(tx,rx){
     console.log("rx ! prod",rx);

     var costo=0;
     var piezas=0

     for(var i=0;i<rx.rows.length;i++){
       var numProdExistencia=rx.rows.item(i).numProdExistencia;
       if(rx.rows.item(i).isAgranel=="true"||rx.rows.item(i).isAgranel==true){
           numProdExistencia=numProdExistencia/1000;

       }
       piezas+=numProdExistencia;
       costo+=(numProdExistencia*rx.rows.item(i).precioCompra);
     }

     //var r=rx.rows.item(0);
     $scope.costo=costo;//r.costo;
     $scope.piezas=piezas;//r.piezas;
     $scope.$apply();
   };
   dbSql.makeInDB(query,[],fSuccess);
 };

    $scope.ordenarInventario=function(more,orderBy){

   var busqueda = String($rootScope.textSearchProduct).replace(" ", "%");

   $scope.getCostoPiezas(busqueda);

   //$(".general-container").unbind();
   $("#inventario_tabla_container").unbind();

   $("#masProductos").prop("disabled",true);
   $("#masProductos").html("Cargando ...");
   $("#masProductos").show();
   console.log("ordenarInventario");

   var condition=" 1 ";
   var offset="";
   if(more){
     offset=" OFFSET "+$scope.productos.length;
   }else{
     console.log("borrar arreglo");
     $scope.productos=[];
   }

   if(typeof busqueda=="undefined" || busqueda ==null || busqueda==""){

     var sortColumn=$("#sortColumn option:selected").val();
     var sortDescription=$("#sortDescription option:selected").val();
     if(sortColumn == "profit"){
       sortColumn = " (precioVenta-precioCompra) ";
     }

     //var condition=" 1 ORDER BY "+sortColumn+" "+sortDescription +" , id ASC LIMIT 10 "+offset;



     //TODO FILTRO
     var subcategorias=$("#filtroInventario-categoria option:selected").val();
     var fabricante=$("#filtroInventario-fabricante option:selected").val();
     console.log("subcategorias!",subcategorias);
     console.log("fabricante!",fabricante);
     if(subcategorias!=""){
       condition+=" AND idSubcategoria="+subcategorias;
     }
     if(fabricante!=""){
       condition+=" AND idFabricante="+fabricante;
     }
     condition+=" ORDER BY ";
     //var orderBy=$("input[name='ordenarInventario']:checked").val();
     console.log("orderBy!",orderBy);
     if(typeof orderBy!="undefined" && orderBy!=""){
       if(orderBy=="nombre"){
         condition+=orderBy+" ASC , ";
       }else{
         condition+=orderBy+" DESC , ";
       }
     }else{
       condition+=" numProdExistencia DESC , ";
     }
     condition += " id ASC LIMIT 20 "+offset;
     ////
     console.log("condition!",condition);
   }else{

     var condition=" upper(codigoBarras) LIKE upper('%"+busqueda+"%') OR upper(nombre) LIKE upper('%"+busqueda+"%') OR upper(descripcion) LIKE upper('%"+busqueda+"%') ";
     condition+=" ORDER BY numProdExistencia DESC , id ASC LIMIT 20 "+offset;
   }
   var arrayData = [];

   // var arrayColumns=["*"];
   var arrayColumns=["CASE WHEN isAgranel == 'true' THEN numProdExistencia/1000 ELSE numProdExistencia END as numProdExistencia, *,  (precioVenta-precioCompra) AS ganancia "];


   console.log("condition:"+condition);

   var functionSuccess= function(tx, rs) {
     if(rs.rows.length>0){
       if(!more){
         console.log("borrar arreglo");
         $scope.productos=[];
       }
       console.log("inicia bucle");
       for (var i = 0; i < rs.rows.length; i++) {
               $scope.productos.push($scope.setObjectProductInventory(rs.rows.item(i)));
           if (!$scope.$$phase) $scope.$apply();
             }
             console.log($scope.productos);
             $("#masProductos").hide();
       //$("#masProductos").prop("disabled",false);
       //$("#masProductos").html("M&aacute;s");

       $("#inventario_tabla_container").scroll(function(){$scope.ordenarInventario(true);});

     }else{
       $("#masProductos").html("No hay m&aacute;s productos para mostrar");
     }

       };

   var functionError = function(tx, err) {
     alert("Ocurrio un error al obtener los productos");
     $("#masProductos").hide();
     //$("#masProductos").prop("disabled",false);
     //$("#masProductos").html("M&aacute;s");
     $("#inventario_tabla_container").scroll(function(){$scope.ordenarInventario(true);});
       };

   dbSql.selectRows("tb_inventario", arrayColumns, condition, arrayData, functionSuccess, functionError);

   $('#modal-ordenarInventario').modal('hide');
   $('#modal-filtrosInventario').modal('hide');
 };

    $scope.sendTPVInventory = function(objProduct,enInventario,arrayUMV,numPiezasAgregadas, isByInvoice = false, isInventoryEntry = false){
        console.log("enviar producto ",objProduct);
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
        objProd.IdDistribuidorExterno = objProduct.idDistribuidorExterno;//": "1459202859365-1",
        objProd.IdDistribuidorVM = objProduct.idDistribuidorVM;//": "0",
        objProd.ExistenciaMinima = objProduct.existenciaMinima;//": "5",
        objProd.ExistenciaOptima = objProduct.existenciaOptima;//": "5",
        objProd.NumProdExistencia = objProduct.numProdExistencia;//": "5",
        objProd.Rotacion = objProduct.rotacion;//": "0.0",
        objProd.isFavorito = objProduct.favorito;//": "false"

        //No se usan con el nuevo cambio de BDs
        objProd.NumPiezasPaquete = 1;//": "0",
        objProd.PrecioSugerido = 0;//": "16.0",
        objProd.PrecioVentaMercado = 0;//": "0.0",
        objProd.isEnInventario = typeof enInventario=="undefined"||enInventario==null?true:enInventario;//objProduct.;//": "true",
        objProd.isEnInventarioMayorista = false;//": "false",

        var date=new Date();
        var fecha = date.getFullYear()+"-"+twoDigitNumber(date.getMonth()+1)+"-"+twoDigitNumber(date.getDate())+" "+twoDigitNumber(date.getHours())+":"+twoDigitNumber(date.getMinutes())+":"+twoDigitNumber(date.getSeconds())+"."+date.getMilliseconds();

        var inventory ={};
        inventory.type="producto";
        inventory.timeStamp=fecha;
        inventory.object=objProd;

        //Guardar Inventario para sincronizar
        var objSinc = {
            type:"inventario",
            timestamp: fecha,
            object: JSON.stringify(inventory)
        };
        console.log("ObjectSincronice",JSON.stringify(objSinc),objSinc);

        // var functionSuccess = function(){
            if((objProd.isAgranel == "true" || objProd.isAgranel == true) && arrayUMV && arrayUMV.length > 0){
                $scope.sendTPVPsus(objProduct,arrayUMV);
            }else{
                //SE AGREGA REGISTRO PARA CONTROLAR SINCRONIZACION DESDE EL SERVIDOR

                var inventory ={};
                inventory.type="existencia";
                inventory.timeStamp=fecha;
                inventory.object=objProd;
                inventory.object.NumProdExistencia = numPiezasAgregadas;

                var objSincronizarExistencia = {
                    type:"inventario",
                    timestamp: fecha,
                    object: JSON.stringify(inventory)
                };
                dbSql.insertRow("Synchronization", objSincronizarExistencia, function () {
                    console.log("Inventario listo para la sincronización");
                    if(!isByInvoice)
                      $scope.sendInventory();
                });
            }
        // }
        // dbSql.insertRow("Synchronization", objSinc, functionSuccess);
        //refrescar favoritos
        if(!isByInvoice)
          factoryDownload.service5();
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
        }
 	      if (!$scope.$$phase) $scope.$apply();
    };

    $scope.Validation_product=function(){

 	if(!$scope.prodNuevo.SKU || $scope.prodNuevo.SKU=="") return false;
  	console.log("code barre",$scope.prodNuevo.SKU);

  	if(!$scope.prodNuevo.nombre || $scope.prodNuevo.nombre=="") return false;
 	 console.log("nombre del producto",$scope.prodNuevo.nombre);

 	if(!$scope.prodNuevo.distribudor || $scope.prodNuevo.distribudor=="") return false;
 	       console.log("distribudor",$scope.prodNuevo.distribudor);

 	if(!$scope.prodNuevo.preciocompra || $scope.prodNuevo.preciocompra=="") return false;
        console.log("PRECIO DE COMPRAS",$scope.prodNuevo.preciocompra);

     if(!$scope.prodNuevo.precioventa || $scope.prodNuevo.precioventa=="") return false;
        console.log("PRECIO DE VENTA",$scope.prodNuevo.precioventa);


     if(!$scope.prodNuevo.cantidad || $scope.prodNuevo.cantidad=="") return false;


 	if($scope.prodNuevo.isAgranel == true){


 		if(!$scope.prodNuevo.unidadMedida || $scope.prodNuevo.unidadMedida=="") return false;
 	      console.log("unidad de medida",$scope.prodNuevo.unidadMedida);


 	     if(!$scope.prodNuevo.cantidad || $scope.prodNuevo.cantidad=="") return false;
 	     console.log("Cantidad",$scope.prodNuevo.cantidad );


 	     // if(!$scope.prodNuevo.unidadMedida_granel || $scope.prodNuevo.unidadMedida_granel=="") return false;
 	     // console.log("unidadMedida granel",$scope.unidadMedida_granel);

 	     // if(!$scope.prodNuevo.cantidad_granel || $scope.prodNuevo.cantidad_granel=="") return false;
 	     // console.log("cantidad granel",$scope.cantidad_granel);


 	}

 	 return true;
 }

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
 				    			if (!$scope.$$phase) $scope.$apply();

 				    			console.log("rs",rs);
 				    			console.log("selec_distributor",$scope.selec_distributor);

 		   				    }
 		   				 	  dbSql.selectRows("tb_distribuidor_externo", arrayColumns, condition, arrayData, functionSuccess);
     }
 };

    $scope.distribudor_select();
    $rootScope.backHeader=function(){
        window.location = "#inventario_menu";
    }

    $scope.modalNuevoProducto = function() {
		    var options = {
		        "backdrop" : "static"
        }
	      //$("#mp-pusher").removeAttr( 'style' );

        $rootScope.blockBackkeyDown = true;
    		$("#modal-nuevo-producto").modal(options).on('hidden.bs.modal', function () {
    	    	$rootScope.blockBackkeyDown = false;
    		});
    		// $("#modal-editar-producto").modal('show');
    }

    $rootScope.direccion = $location.path();
    //$rootScope.$apply();
    $scope.productos = Array();

    $scope.salidasReady  = function (){
    conection =   $rootScope.networkStatusConnection;

      dev_height = screen.height;
      $("#divTituloEntrada").css("height",parseInt(dev_height*.1));

      $rootScope.objSearchResult=[];
      $rootScope.objSearchResultSecond=[];
      $rootScope.textSearchProduct="";
      $rootScope.msgRespSearchProd="";
      $rootScope.respSearchProductShow = false;
      $scope.$apply();
      $rootScope.$apply();

      var span = document.getElementsByClassName("closeModalSalidas")[0];
      span.onclick = function() {
          document.getElementById('myModal').style.display = "none";
      }

      };

    //Metodo que se dispara al escanear un producto
    $rootScope.buscarProductoEscaneado = function(codigoDeBarras){
        getallProducts(processProducts,codigoDeBarras);
    };

    /**
    * Función para abrir los dos escaners 
    * ejecuta la función getallProducts cuando obtiene el SKU
    * @param {*} fromModal Obsoleto
    */
    $rootScope.scanCode = function(fromModal) {
        cordova.plugins.diagnostic.requestCameraAuthorization(function(status){
          
          var paramScanCode = {};
          paramScanCode.continuousMode = true;
          paramScanCode.isActiveScandit = ($scope.configuracionesGlobales && $scope.configuracionesGlobales.scandit)? true : false;
          paramScanCode.numberScan = 0;
          $scanCB.scanCode(function(resp){
            paramScanCode.numberScan = paramScanCode.numberScan + 1;
            getallProducts(processProducts, resp);
          },function(){
            if(paramScanCode.numberScan == 0){
              $scope.messageShow(" <strong>¡Ups!</strong> No fue posible leer el código de barras.");
            }
          }, paramScanCode);

        }, function(){
            $scope.messageShow("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > AppD00 > Permisos.");
        });
    }

    $scope.selectedObjectAction = function (selectedObject,isNew) {
        doProductsEntrada([selectedObject]);
      //  getallProducts(processProducts,selectedObject.nombre);
        $rootScope.objSearchResult=[];
        $rootScope.objSearchResultSecond=[];
        $rootScope.textSearchProduct="";
        $rootScope.msgRespSearchProd="";
        $rootScope.respSearchProductShow = false;
      //  $scope.$apply();
      //  $rootScope.$apply();
    }

  	$rootScope.searchProduct = function() {
    		$rootScope.countCaracterSearch++;
    		setTimeout(function(){

    				$rootScope.countCaracterSearch--;
    				if($rootScope.countCaracterSearch<1){
              console.log("count < 1 ");
    				$rootScope.objSearchResult=[];
    				$rootScope.objSearchResultSecond=[];

    				if(String($rootScope.textSearchProduct)!="" && String($rootScope.textSearchProduct).length>2){
              console.log("textSearchProduct > 2");

    					$rootScope.respSearchProductShow = true;
    					if (dbSql != null) {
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

          					    				if (!$scope.$$phase) $scope.$apply();
          						            }
    								//	$rootScope.searchGeneral = $rootScope.objSearchResult + $rootScope.SearchBaseSec();

    								}else{
    					//				$rootScope.SearchBaseSec();
    									$rootScope.msgRespSearchProd="¡Sin registros!";//¡Sin registros!

    									$scope.$apply();

    									if(dbSql != null){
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
    									        }
    								        };
    								        dbSql.makeInDB("SELECT * FROM tb_productos WHERE REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(nombre),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') like REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(?),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') or REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(descripcion),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') like REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(LOWER(?),'á','a'), 'é','e'),'í','i'),'ó','o'),'ú','u'),'ñ','n') or codigoBarras like ? LIMIT 70",arrayData,functionSuccessSecond);
    									}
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
          console.log("es mayor que 1 el primero");
    			$rootScope.getScrollHeight();
    		}, 1500);

    }

    $rootScope.objSearchResult=[];
    $rootScope.objSearchResultSecond=[];
    $rootScope.countCaracterSearch=0;
    $rootScope.msgRespSearchProd="";

    $rootScope.getScrollHeight = function(){
  		// 198px
  		$scope.heightScroll = document.body.scrollHeight-55;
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

    $scope.validateNewProduct = function() {
		console.log("1");
		if($("#modal-nuevo-producto #new_product_name").val()=="") return false;
		console.log("2");
		if($("#modal-nuevo-producto #new_product_sku").val()=="") return false;
		console.log("3");
		if($("#modal-nuevo-producto #new_product_quantity").val()=="") return false;
		console.log("4");
		if($("#modal-nuevo-producto #new_product_buy_price").val()=="" || $("#modal-nuevo-producto #new_product_buy_price").val()=="0.0" || $("#modal-nuevo-producto #new_product_buy_price").val()=="0") return false;
		console.log("5");
		if($("#modal-nuevo-producto #new_product_sell_price").val()=="" || $("#modal-nuevo-producto #new_product_sell_price").val()=="0.0" || $("#modal-nuevo-producto #new_product_buy_price").val()=="0") return false;
		console.log("6");
		// if($('#modal-nuevo-producto #new_product_unit option:selected').val()=="") return false;
		// console.log("7");
		// if($('#modal-nuevo-producto #new_product_category option:selected').val() == "1000") return true;
		// console.log("8");
		if(parseFloat($("#modal-nuevo-producto #new_product_buy_price").val()) > parseFloat($("#modal-nuevo-producto #new_product_sell_price").val())) return false;
		console.log("9");

		return true;
	};

    $scope.rows_granel =[];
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

    $scope.modalNuevoProductoClose = function() {
    		$("#modal-nuevo-producto").modal('hide');
          $('.gran_pro').removeClass('desable').attr('disabled',false);
    	    //$("#mp-pusher").removeAttr( 'style' );

        	$scope.cleanFields();
    		$rootScope.blockBackkeyDown = false;
    		$rootScope.blockBackkeyDownAccion =0;

        	$scope.prodNuevo = {};
    		$("#prod_granel").is(":checked");
    		$scope.rows_granel=[];
    		$scope.unit_gran="";
    		// $scope.units_Granel="";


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
    		//$("#new_product_provider").val("");
    		//$('[id=new_product_category]').val( '' );
    		//$('[id=new_product_unit]').val( '' );
    	}

    document.addEventListener("deviceready", $scope.salidasReady, false);

    function getallProducts(callback, producto ){
      dbSql.makeInDB("SELECT * FROM tb_inventario where nombre like  '%"+producto+"%' or codigoBarras like  '%"+producto+"%' ",
      [],
      function(data1,results)
      {
        console.log("successdb",results);
        if (results.rows.length == 0) {
         //  $scope.searchProductWithServiceEntradas(producto, producto, function(){
         //    $scope.prodNuevo.SKU = producto;
         //    $('#modal-nuevo-producto').modal('show');
         //    $scope.$apply();
         //    console.log("error al buscar");
         //  }, function(data){
         //    console.log("successdb2");
         //    console.log("eldata",data);
         //    // $scope.productoNuevo(data)
            $scope.messageShow("<strong>¡Ups!</strong> Producto no encontrado",'3000');
         //  });
        }else{
          callback(results);
        }
      }, function(){

      //   $scope.searchProductWithServiceEntradas(producto, producto, function(){
      //     console.log("error al buscar");
      //   }, function(data){
      //     console.log("successdb2");
      //     console.log("eldata",data);
      //    //  $scope.productoNuevo(data)
         $scope.messageShow("<strong>¡Ups!</strong> Producto no encontrado",'3000');
      //   });

      });
    }

    function processProducts(products){
      $scope.productos  = products.rows;
      doProductsEntrada(products.rows);
     }

    $rootScope.guardarProductoNuevo = function(){
        var precioCompra = $scope.prodNuevo.preciocompra;
        var precioVenta = $scope.prodNuevo.precioVenta;
        var cantidad = $scope.prodNuevo.cantidad;
        if (precioCompra  == 0 || precioVenta == 0 || cantidad == 0 || cantidad == "") {
            toast("Verifique sus Valores",3000);
        }else if(precioCompra > precioVenta){
            toast("Precio de compra no puede ser mayor que el precio de venta",3000);
        }else if(precioCompra  < 0 || precioVenta < 0 || cantidad < 0){
            toast("Verifique sus Valores",3000);
        }else{
            var dataObject = JSON.parse($('#object-content').data('object'));
            dataObject.precioCompra = precioCompra;
            dataObject.precioVenta = precioVenta;
            dataObject.numProdExistencia = cantidad;

            dbSql.insertRow("tb_inventario",dataObject, function(data,data2){
                console.log("success",data);
                console.log("success",data2);
                doProducts([dataObject]);
            });
        }
    }

    $scope.searchProductWithServiceEntradas = function(sku, name, failFunction, funcitonSuccess){
     		//$scope.errorShow(" <strong>¡Buscando..!</strong> Se esta buscando producto en el servidor VM.");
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
     						"<buscaProducto type=\"VPP\" idTransSwitch=\""+generateIdTransaction(infoService.idUsuarioOrigen)+"\" idUsuarioOrigen=\""+infoService.idUsuarioOrigen+"\" aliasUsuarioOrigen=\""+infoService.alias+"\" idTipoPago=\"5\" idTiendaVM=\""+idTienda+"\" >"+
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
     						// $scope.errorShow("¡Error "+objService.response.idError+"! "+objService.response.descripcionError);
     						info.failFunction("¡Error "+objService.response.idError+"! "+objService.response.descripcionError);
     					}else{
     						/* Desencriptar */
     						var fSuccessD = function(respMsgDese, infoD){
     							var respXml = respMsgDese;
     							var registroResp = x2js.xml_str2json(respXml).productos;
     							console.log("registroResp",JSON.stringify(registroResp));
     							if(registroResp.__text != "BAD"){
     								var arrayRows = null;
     								if(Array.isArray(registroResp.P))
     									var arrayRows = registroResp.P;
     								else
     									var arrayRows = new Array(registroResp.P);

     								// for (
     								var i = 0;
     								// i < arrayRows.length; i++) {
     									arrayData = arrayRows[i].split("|");

     									var objProduct = {};
     										objProduct.id = arrayData[1];
     										// objProduct._id = "ProductInventory_"+idTienda+"_"+arrayData[2];
     									    objProduct.nombre = arrayData[3];
     									    objProduct.descripcion = arrayData[4];
     									    objProduct.idUnidadDeMedida = 3;//Piezas
     									    objProduct.idSubcategoria = 54;//Otros
     									    objProduct.pathSmallBitmap = "";
     									    objProduct.codigoBarras = arrayData[2];
     									    objProduct.precioCompra = 0;
     									    objProduct.precioVenta = 0;
     									    objProduct.isAgranel = false;
     									   	objProduct.numProdExistencia = 0;
     									    objProduct.rotacion = parseFloat(0);
     									    objProduct.favorito = "false";

     										// objProduct.profit = 0;
     									 //    objProduct.path = "";//storeImages+urlImage;
     									 //    objProduct.bigImagePath = "";

     									funcitonSuccess(objProduct);
     								// }
     							}else{ //fin if __text
     								// $scope.errorShow("<strong>Nota: </strong> No se encontro ningun producto.");
     								info.failFunction("<strong>Nota: </strong> No se encontro ningun producto.");
     							}
     						};	//Fin fSuccessD
     						desencriptarThread(objService.response.msg,fSuccessD, info.failFunction, null, objService.response.checksum, infoService.key);

     					}//fin else error
     				};
     				servicioPOST("transaccion","request="+JSON.stringify(request),successTransaction,info.failFunction,"Buscando producto en el servidor desde ventas");
     			}// fSuccess
     			encriptarThread(JSON.stringify(cont),fSuccess, failFunction, infoObject, checksum, infoService.key);
     		}; //FIn function param
     		getNewParamServiceThread(failFunction, functionParam);
      };    
    
    $scope.processProductsInvoice = function(arrayProducts) {
        var deferred = $q.defer();
        if(arrayProducts.length > 0){
          $(".download_text").html("Procesando factura ...");
          var promises = [];
          for (var cont = 0; cont < arrayProducts.length; cont++) {
              (function(cont){
                  let producto = arrayProducts[cont];
                    if(producto.isNew){//Alta de un nuevo usuario
                        var promiseAddProd = $scope.agregarProductoAlInventario(producto);
                        promises.push(promiseAddProd);
                        promiseAddProd.then(function(exist){
                            console.log("add success: "+producto.prodId);
                        },function(err){
                            deferred.reject("Error, No fue posible dar de alta el producto: "+producto.nombre)
                            console.log("Error");
                        });
                    }else{//Editar el producto
                        var promiseEditProd = $scope.editarProducto(producto);
                        promises.push(promiseEditProd);
                        promiseEditProd.then(function(exist){
                            console.log("edit success: "+producto.prodId);
                        },function(err){
                            deferred.reject("Error, No fue posible editar el producto: "+producto.nombre)
                            console.log("Error");
                        });
                    }
              })(cont);
          }

          console.log("Termina iteracion");
          Promise.all(promises).then(() => {
              deferred.resolve(true);
              $scope.sendInventory();
          });

        }else{
          deferred.reject("Error, no se obtuvieron productos.");
        }

        return deferred.promise;

    };

      $scope.agregarProductoAlInventario = function(newProduct) {
        var deferred = $q.defer();
        if (newProduct) {  
            var productoNuevo = {
                "id": String(newProduct.prodId),
                "nombre": newProduct.nombre,
                "descripcion": newProduct.nombre,
                "idUnidadDeMedida": 10000,//newProduct.idUnidadDeMedida,
                "cantidad": 0, 
                "idSubcategoria": 10000,//categoriaId,
                "idFabricante": "77",
                "pathSmallBitmap": "productos/" + newProduct.codigoBarras + ".png", 
                "codigoBarras": newProduct.codigoBarras,
                "precioCompra": newProduct.precioCompra,
                "precioVenta": newProduct.precioVenta,
                "isMultiprod": false,
                "isAgranel": false,
                "forzarPrecio": true,
                "idDistribuidorExterno": 0,
                "idDistribuidorVM": "",
                "existenciaMinima": 0,
                "existenciaOptima": 0,
                "numProdExistencia": 0, //Se cambio por el alta de un nuevo producto, no enviava el inventario
                "rotacion": 0,
                "favorito": newProduct.isFavorito
            };
            factoryDownload.service4(productoNuevo.pathSmallBitmap);//descarga imagen
            let functionSuccess = function() {
                $scope.sendTPVInventory(productoNuevo,true,undefined,0, true); //Enviar Producto Nuevo
                doProductsEntrada([productoNuevo], newProduct.cantidad);   
                deferred.resolve(true);  
            }
            dbSql.insert("tb_inventario", productoNuevo, functionSuccess,function(){
              deferred.reject("Error al agregar el producto!");
            });
        } else {
          deferred.reject("Error el cargar el producto!");
        }

        return deferred.promise;
      }

      //Editar Producto por Factura
      $scope.editarProducto = function(editProduct) {
          var deferred = $q.defer();
          let prodEdit = {
                  "id": String(editProduct.prodId),
                  "nombre": editProduct.nombre,
                  "descripcion": editProduct.nombre,
                  "pathSmallBitmap": "productos/" + editProduct.codigoBarras + ".png", 
                  "codigoBarras": editProduct.codigoBarras,
                  "precioCompra": editProduct.precioCompra,
                  "precioVenta": editProduct.precioVenta,
                  "favorito": editProduct.isFavorito,
                  "forzarPrecio": true
          } ;
          let arrayCondition = ["id = ?"];
          let arrayDataCondition = [String(editProduct.prodId)];
          dbSql.updateRows("tb_inventario", prodEdit, arrayCondition, arrayDataCondition, 
            function(){
              // Agregar ajuste a FB
              // var antes = $.extend(true, {}, $scope.productoAnterior);
              // var despues = $.extend(true, {}, $scope.prodEdit);
              // guardarAjusteEnFirebase(antes, despues);

              $scope.inventoryToEditSinc(editProduct, editProduct.cantidad).then(function () {
                  deferred.resolve(true); 
              },
              function (error) {
                  deferred.reject(error);   
              });
               
          },function(){
              deferred.reject("Error al editar el producto!");
          });

          return deferred.promise;
      }

      $scope.inventoryToEditSinc = function(prod,newCantidad) {
          var deferred = $q.defer();
          var arrayColumns = ["cantidad", "codigoBarras", "descripcion", "existenciaMinima", "existenciaOptima", "id", "idDistribuidorExterno", "idDistribuidorVM", "idFabricante", "idSubcategoria", "idUnidadDeMedida", "pathSmallBitmap", "nombre", "numProdExistencia", "precioCompra", "precioVenta", "rotacion", "isAgranel", "favorito"];
          var condition = "id = ? OR codigoBarras = ?";
          var arrayData = [String(prod.prodId), prod.codigoBarras];
          var functionSuccess = function(tx, rs) {
              if (rs.rows.length > 0) {
                  var obj = rs.rows.item(0);
                  $scope.sendTPVInventory(obj,true,undefined,0, true);
                  doProductsEntrada([obj], newCantidad);
                  deferred.resolve(true);
              } else {
                  console.log("No se encontro ese producto");
                  deferred.reject("No se encontro ese producto");
              }
          };
          var functionError = function() {
              console.log("Error al obtener toda la información del producto modificado");
              deferred.reject("Error al obtener toda la información del producto modificado");
          }
  
          dbSql.selectRows("tb_inventario", arrayColumns, condition, arrayData, functionSuccess, functionError);

          return deferred.promise;
      };

      $scope.processDataInventory = function(productosSalidas, firebase, updates)
      {
        var promises = [];
            for(let cont=0; productosSalidas.length > cont; cont++ ){ 
              (function(cont){
                let item = productosSalidas[cont];

                console.log("valores DB ",item );
                console.log("valores DB ",item.numPiezas);
                console.log("valores DB ",item.idProducto);
                var quedan = parseInt(item.existenciaAnterior)+parseInt(item.numPiezas);
                var pventa = document.getElementById('pventa'+parseInt(item.idProducto)).value
                var pcompra = document.getElementById('quedan'+parseInt(item.idProducto)).value
                var idp = item.idProducto;
                pventa = pventa.replace("$","");
                pcompra = pcompra.replace("$","");
                var promiseUpdateProd = $scope.updateDataInventory(quedan, pcompra, pventa, item, idp);
                promises.push(promiseUpdateProd);
                promiseUpdateProd.then(function(exist){
                      // console.log("Entrada success");
                },function(err){
                      deferred.reject("Error, No fue posible dar de alta el producto: "+producto.nombre)
                      console.log("Error");
                });
                

              })(cont);
          }
          
          Promise.all(promises).then(() => {
              $scope.sendInventory();
              $('#modalLoading').modal('hide')
              $("#containerElement").empty();

              $("#toastGuardarSalidas").fadeIn();
              setTimeout(function(){
                  $("#toastGuardarSalidas").fadeOut();
                  window.location = "#inventario_menu";
              }, 3000);
              console.log("antesde firebase");
              return  firebase.database().ref().update(updates);
          });  
      }

      $scope.updateDataInventory = function(quedan, pcompra, pventa, item, idp)
      {
        var deferred = $q.defer();
        dbSql.makeInDB("UPDATE tb_inventario SET numProdExistencia ="+quedan+ ",precioCompra ="+pcompra+", precioVenta = "+pventa+"  where id ='"+item.idProducto+"'",
          [],
          function(data1,results){
              console.log(results);
              if(results.rowsAffected>0){
                  //TODO SINCRONIZAR
                  var arrayCondition=["id = ?"];
                  var arrayDataCondition = [idp];

                  try{
                      console.log("actualizarDetalle");

                      var functionSuccess = function(tx, rs) {
                          if(rs.rows.length>0){
                              angular.element(document.getElementById("indicador_entrada")).scope().sendTPVInventory(rs.rows.item(0),null,null,item.numPiezas,true,true);
                              deferred.resolve(true);
                          }
                      }

                      dbSql.makeInDB("SELECT * FROM tb_inventario WHERE id=? ",arrayDataCondition,functionSuccess);
                  }catch(err){
                    deferred.reject("Error el cargar el producto!");
                  }
                  //
              }else{
                deferred.reject("Error el cargar el producto!");
              }
          },function(dataError){
              deferred.reject("Error el cargar el producto!");
          });
          return deferred.promise;
      }
});


function incremValueEntrada(id){
    var elemntEdit = document.getElementById(id);
    var val = parseInt(elemntEdit.val());
    val = val+1;
    elemntEdit.edit(val);
    setCantidad()
    setTotalEntradas()
}

function productDisplayEntrada(codigoBarras){
    var result = false;
     $(".valorSalidas").each(function(index){
         if ($(this).data("producto").codigoBarras.toString() == codigoBarras.toString()) {
              var id = $(this).data("producto").id.toString();
              var valchange = parseInt($("#inpprodid"+id).val());
              valchange = valchange+1;
              $("#inpprodid"+id).val(valchange);
               result = true;
         }
    });
    return result;
}

function validateHideFooter(hide){
  setTimeout(function(){

    if(hide){
      var porcentajeHeader = ($(".dinamicNavBar").height() * 100) / window.innerHeight;
      var porcentajeTarjeta = ($(".productos-container").height() * 100) / window.innerHeight;
      var porcentajeFooter = ($(".menu_footer_new").height() * 100) / window.innerHeight;
      var porcentajeRestantePantalla = 100-(porcentajeHeader+porcentajeTarjeta);
      if(porcentajeRestantePantalla<=porcentajeFooter){
        $('.menu_footer_new').hide();
      }
    }
    if(!hide){
      $('.menu_footer_new').show();
    }
  },500);

}

function doProductsEntrada(objectProduct, addStock){

        if(objectProduct.length == 0){

            alert("Debes dar de alta el producto en inventario primero");
            return;
        }

        $("#mensaje-inst").css("display","none");
        $("#tablell").css("display","block");

        //$("#containerElement").empty();
        var container = document.getElementById("containerElement");
        $("#indicador_entrada").css("display","none");
        $(".divProductosEntrada").css("margin-top","0px");

        for (var i = 0; i < objectProduct.length; i++) {
           if (productDisplayEntrada(objectProduct[i].codigoBarras)) {

              return ;
          }else {
            if(objectProduct[i].isAgranel===true || objectProduct[i].isAgranel==="true")
            objectProduct[i].numProdExistencia=objectProduct[i].numProdExistencia/1000;
              console.log("producti",objectProduct[i]);
              var genRow = document.createElement("div");
                  genRow.setAttribute("class","row productos-container")
                  genRow.setAttribute("id","productosContainer"+parseInt(objectProduct[i].id))

              var spanClose =  document.createElement("div");
                  spanClose.setAttribute("class","close-elements");
                  spanClose.setAttribute("id","close");
                  spanClose.setAttribute("onclick","removeItemEntrada('productosContainer"+parseInt(objectProduct[i].id)+"')");

              var x3Img = document.createElement("div");
                  x3Img.setAttribute("class","col-xs-3");
                  x3Img.setAttribute("style","padding: 1px;");

              var centerImg = document.createElement("center");
              var img = document.createElement("img");
              var urlPath = cordova.file.dataDirectory+objectProduct[i].pathSmallBitmap
                  img.setAttribute("src",urlPath);
                  img.setAttribute("onerror","this.src='img/general/inventory/productos_1.png'");
                  img.setAttribute("class","img-responsive center-block oferta-row-img img-inventario");

              var x9Data = document.createElement("div");
                x9Data.setAttribute("class","col-xs-9");

              var pName = document.createElement("p");
                  pName.setAttribute("class","txt_ninventario ng-binding");
                  pName.innerHTML = objectProduct[i].nombre;

              var x4Int = document.createElement("div");
                  x4Int.setAttribute("class","col-xs-5");
                  x4Int.setAttribute("style","padding: 0; padding-bottom: 4%; ");

            var x31 = document.createElement("div");
                x31.setAttribute("class","input-group");
                x31.setAttribute("id","unopp");

            var pQueda = document.createElement("p");
            pQueda.setAttribute("class","inventario-detalle colorGeneral");
            pQueda.setAttribute("style","text-align: center; margin:0;    font-weight: bolder; ");
            pQueda.innerHTML = "PRECIO COMPRA";

            var inpIncrQueda = document.createElement("input");
               inpIncrQueda.setAttribute("type","number");
               inpIncrQueda.setAttribute("value",objectProduct[i].precioCompra);
               inpIncrQueda.setAttribute("id","quedan"+parseInt(objectProduct[i].id));
               inpIncrQueda.setAttribute("style","font-size: 2em;width: 100%;");
               inpIncrQueda.setAttribute("class"," input-salidas val-check ");
               inpIncrQueda.setAttribute("onfocusout","validateHideFooter(false);");
               inpIncrQueda.setAttribute("onfocus","validateHideFooter(true);");
               if((typeof  objectProduct[i].forzarPrecio == 'string') && objectProduct[i].forzarPrecio.toLowerCase() === "true")
                    inpIncrQueda.setAttribute('disabled', true);

            var x32= document.createElement("div");
                x32.setAttribute("class","input-group");
                x32.setAttribute("id","unop");

            var pQuedaV = document.createElement("p");
            pQuedaV.setAttribute("class","inventario-detalle colorGeneral");
            pQuedaV.setAttribute("style","text-align: center; margin:0;    font-weight: bolder; ");
            pQuedaV.innerHTML = "PRECIO VENTA";

            var inpIncrQuedaV = document.createElement("input");
                inpIncrQuedaV.setAttribute("type","number");
                inpIncrQuedaV.setAttribute("onfocusout","validateHideFooter(false);");
                inpIncrQuedaV.setAttribute("onfocus","validateHideFooter(true);");
                inpIncrQuedaV.setAttribute("value",objectProduct[i].precioVenta);
                inpIncrQuedaV.setAttribute("id","pventa"+parseInt(objectProduct[i].id));
                inpIncrQuedaV.setAttribute("class"," input-salidas ");
                inpIncrQuedaV.setAttribute("style"," font-size:2em; width: 100%;");
                if((typeof  objectProduct[i].forzarPrecio == 'string') && objectProduct[i].forzarPrecio.toLowerCase() === "true")
                    inpIncrQuedaV.setAttribute('disabled', true);

            //  var pQuedaVal = document.createElement("p");
            //      pQuedaVal.setAttribute("class","ng-binding ng-scope itemsExistByProd");
            //      pQuedaVal.setAttribute("data-producto",JSON.stringify(objectProduct[i]));
             //
            //      pQuedaVal.setAttribute("style","color:#337ab7; font-weight: bold; font-size: 4em; text-align: center;");
            //      pQuedaVal.innerHTML =  objectProduct[i].numProdExistencia;

            var x8Data = document.createElement("div");
                x8Data.setAttribute("class","col-xs-7");

              var x8Data2 = document.createElement("div");
                x8Data2.setAttribute("class","col-xs-5 col-xs-offset-1");

            //Se añade existencia
            var rowExis = document.createElement("div");
                rowExis.setAttribute("class","row");

            var pExis = document.createElement("p");
            pExis.setAttribute("class","inventario-detalle colorGeneral");
            pExis.setAttribute("style","text-align: center; margin:0;    font-weight: bolder; ");
            pExis.innerHTML = "EXISTENCIA";

            var inpExis = document.createElement("input");
            inpExis.setAttribute("type","number");
            inpExis.setAttribute("onfocusout","validateHideFooter(false);");
            inpExis.setAttribute("onfocus","validateHideFooter(true);");
            inpExis.setAttribute("value",objectProduct[i].numProdExistencia);
            inpExis.setAttribute("id","exist"+parseInt(objectProduct[i].id));
            inpExis.setAttribute("style","font-size: 2em;width: 100%;");
            inpExis.setAttribute("disabled", true);
            inpExis.setAttribute("class"," input-salidas val-check ");

            //END

            var pBaja = document.createElement("p");
                pBaja.setAttribute("class","inventario-detalle colorGeneral");
                pBaja.setAttribute("style","text-align: center; margin:0;    font-weight: bolder; ");
                pBaja.innerHTML = "CANTIDAD";

            var rowCantidad = document.createElement("div");
                rowCantidad.setAttribute("class","row");

                var btnContainer1 =  document.createElement("div");
                btnContainer1.setAttribute("class","col-xs-3 out-padding");
                btnContainer1.setAttribute("style","text-align: right;   ");

                var btnIncr = document.createElement("div");
                     btnIncr.setAttribute("id","incprodid"+parseInt(objectProduct[i].id));
                    btnIncr.setAttribute("class","button-salidas incrementarSalida");
                    btnIncr.setAttribute("onclick","incremValueEntrada(inpprodid"+parseInt(objectProduct[i].id)+");");
                    btnIncr.setAttribute("style","background: url('./img/{{$root.proyect}}/Inventory/plus_mod_icon.svg');    margin-top: -15%;");


              var center1= document.createElement("center");
              var p = document.createElement("p");

              center1.appendChild(p);
              btnIncr.appendChild(center1)

                var inpContainer = document.createElement("div");
                    inpContainer.setAttribute("class","col-xs-6 out-padding");
                    console.log("prioduadlknaslkads,0 ",objectProduct[i]);

               var inpIncr = document.createElement("input");
                  inpIncr.setAttribute("type","number");
                  inpIncr.setAttribute("value",((addStock) ? String(addStock) : "1"));
                  inpIncr.setAttribute("onfocusout","validateHideFooter(false);");
                  inpIncr.setAttribute("onfocus","validateHideFooter(true);");
                  inpIncr.setAttribute("id","inpprodid"+parseInt(objectProduct[i].id));
                  inpIncr.setAttribute("class"," input-salidas valorSalidas");
                  inpIncr.setAttribute("data-producto",JSON.stringify(objectProduct[i]));
                  inpIncr.setAttribute("style","width: 100%; text-align: center;    color: #88858; font-size: 2em; ");

              var btnContainer2 =  document.createElement("div");
              btnContainer2.setAttribute("class","col-xs-3 out-padding");

              var btnIncr2 = document.createElement("div");
                  btnIncr2.setAttribute("id","decprodid"+parseInt(objectProduct[i].id));
                  btnIncr2.setAttribute("class","button-salidas decrementarSalidas");
                  btnIncr2.setAttribute("onclick","decremValueEntradas(inpprodid"+parseInt(objectProduct[i].id)+");");
                  btnIncr2.setAttribute("style","background: url('./img/{{$root.proyect}}/Inventory/minus_mod_icon.svg');    margin-top: -15%;");

                  var center2= document.createElement("center");
                  var p2 = document.createElement("p");
                  p2.setAttribute("style","font-size: 2em; font-weight: bolder;");
                  // p2.innerHTML = "-";
                  center2.appendChild(p2);
                  btnIncr2.appendChild(center2)

                  btnContainer1.appendChild(btnIncr2);
                  inpContainer.appendChild(inpIncr);
                  btnContainer2.appendChild(btnIncr);

                  rowExis.appendChild(pExis);
                  rowExis.appendChild(inpExis);

                  rowCantidad.appendChild(pBaja);
                  rowCantidad.appendChild(btnContainer1);
                  rowCantidad.appendChild(inpContainer);
                  rowCantidad.appendChild(btnContainer2);

                  // x8Data.appendChild(pBaja);
                  x8Data2.appendChild(rowExis);//
                  x8Data.appendChild(rowCantidad);

                  x31.appendChild(pQueda);
                  x31.appendChild(inpIncrQueda);

                  x32.appendChild(pQuedaV);
                  x32.appendChild(inpIncrQuedaV);


                  x4Int.appendChild(x31);
                  x4Int.appendChild(x32);
                  x9Data.appendChild(spanClose);
                  x9Data.appendChild(pName);
                  x9Data.appendChild(x4Int);
                  x9Data.appendChild(x8Data2);
                  x9Data.appendChild(x8Data);

                  centerImg.appendChild(img);
                  x3Img.appendChild(centerImg);

                //  genRow.appendChild();
                  genRow.appendChild(x3Img);
                //  genRow.appendChild(pName);////
                  genRow.appendChild(x9Data);

                  container.appendChild(genRow);
                  var clearBoth = document.createElement("div");
                      clearBoth.setAttribute("style","clear:both");
                      container.appendChild(clearBoth);
          }
         }
         //
         setCantidad();
         setTotalEntradas();
        //  $rootScope.objSearchResult=[];
        //  $rootScope.objSearchResultSecond=[];
        //  $rootScope.textSearchProduct="";
        //  $rootScope.msgRespSearchProd="";
        //  $rootScope.respSearchProductShow = false;
      //   if (!$scope.$$phase) $scope.$apply();
      //   $rootScope.$apply();
      $('.input-salidas').unbind("change");
      $('.input-salidas').bind("change", function() {

        console.log("this",$(this).val());
        if($(this).val()==""||isNaN($(this).val())){
          $(this).val("0");
        }


        console.log("bind");
        setCantidad();
        setTotalEntradas();
          });
      $('.val-check').bind("change", function() {
        console.log("bind");
        setCantidad();
        setTotalEntradas();
          });
}

  function incremValueEntrada(id){
    var elemntEdit = $("#"+id.id);
    var val = parseInt(elemntEdit.val());
        val = val+1;
        elemntEdit.val(val);
        setCantidad();
        setTotalEntradas();
  }

  function decremValueEntradas(id){
    var elemntEdit = $("#"+id.id);
    var val = parseInt(elemntEdit.val());
        val = val-1;
        if (val <= 0) {
          val = 0;
        }
        elemntEdit.val(val);
        setCantidad();
        setTotalEntradas();
  }

function getAndWriteFBEntradas(){
    var productosSalidas = [];
    var productosTotal = 0;
    var productosCosto = 0;
    var salidasInventarioConsolidado = {};
    var stopExecution = 0;

    if ($(".valorSalidas").length != 0) {
        productosTotal = $(".valorSalidas").length;
        $(".valorSalidas").each(function(index){
            if (parseInt($(this).val()) != 0) {
                productosSalidas.push(writeEntradas($(this).data("producto"),index,$(this).val()));
            }else{
                alert("Productos sin cantidad de salidas");
                productosSalidas = [];
                stopExecution = 1;
            }
        });

        if (stopExecution == 0) {
            productosCosto = document.getElementById('ptotal').innerHTML;
            productosCosto = productosCosto.replace("$","");
            var cantidadTotalp  = document.getElementById('pcantidad').innerHTML;

            console.log(productosSalidas);
            salidasInventarioConsolidado.fechaHora = getFormattedDate();
            salidasInventarioConsolidado.totalProductos = productosTotal;
            salidasInventarioConsolidado.costoProductos = productosCosto;
            salidasInventarioConsolidado.productos = productosSalidas;
            salidasInventarioConsolidado.totalGeneral = cantidadTotalp;

            document.getElementById('pcantidad').innerHTML = "0";
            document.getElementById('ptotal').innerHTML = "$0";
            document.getElementById('mensajeModalSalidas').innerHTML = "Entradas Registradas Correctamente";
            //document.getElementById('myModal').style.display = "block";

            var newPostKey = firebase.database().ref().child('/Tiendas/'+idTienda+'/entradasInventario/').push().key;
            //
            var updates = {};
            updates['/Tiendas/'+idTienda+'/entradasInventario/' + newPostKey] = salidasInventarioConsolidado;
            console.log("entradas granel",productosSalidas);

            if(conection){
                productosSalidas.forEach(function(element){
                    var  objectPush = {};
                    objectPush.movilId = parseInt(infoService.idUsuarioOrigen,10);
                    objectPush.codigoBarras = element.codigoBarras;
                    objectPush.prodId = parseInt(element.prod,10);
                    if(element.isAgranel){
                        objectPush.cantidad = element.numPiezas/1000;
                    }else{
                        objectPush.cantidad = element.numPiezas;
                    }
                    objectPush.precioCompra = element.precioCompra;
                    objectPush.precioVenta = element.precioVenta;
                    objectPush.nombre = element.nombreProducto;
                    objectPush.tipo = 4;
                    objectPush.timeStamp = firebase.database.ServerValue.TIMESTAMP;
                    writeOnlineFB(objectPush);
                });
            }else{
                productosSalidas.forEach(function(element){
                    var  objectPush = {};
                    objectPush.movilId = parseInt(infoService.idUsuarioOrigen,10);
                    objectPush.codigoBarras = element.codigoBarras;
                    objectPush.prodId = parseInt(element.prod,10);
                    if(element.isAgranel){
                        objectPush.cantidad = element.numPiezas/1000;
                    }else{
                        objectPush.cantidad = element.numPiezas;
                    }
                    objectPush.precioCompra = element.precioCompra;
                    objectPush.precioVenta = element.precioVenta;
                    objectPush.nombre = element.nombreProducto;
                    objectPush.tipo = 4;
                    objectPush.timeStamp = firebase.database.ServerValue.TIMESTAMP;
                    writeOffline(objectPush);
                });
            }

            $(".download_text").html("Aplicando entradas de inventario ...");
            $('#modalLoading').modal({backdrop: 'static', keyboard: false, closeOnEscape: false }).on('hidden.bs.modal', function () {
              
            });

            

          //   var promises = [];
          //   for(let cont=0; productosSalidas.length > cont; cont++ ){ 
          //     (function(cont){
          //       let item = productosSalidas[cont];

          //       console.log("valores DB ",item );
          //       console.log("valores DB ",item.numPiezas);
          //       console.log("valores DB ",item.idProducto);
          //       var quedan = parseInt(item.existenciaAnterior)+parseInt(item.numPiezas);
          //       var pventa = document.getElementById('pventa'+parseInt(item.idProducto)).value
          //       var pcompra = document.getElementById('quedan'+parseInt(item.idProducto)).value
          //       var idp = item.idProducto;
          //       pventa = pventa.replace("$","");
          //       pcompra = pcompra.replace("$","");
          //       var promiseUpdateProd = angular.element(document.getElementById("indicador_entrada")).scope().updateDataInventory(quedan, pcompra, pventa, item, idp);
          //       promises.push(promiseUpdateProd);
          //       promiseUpdateProd.then(function(exist){
          //             // console.log("Entrada success");
          //       },function(err){
          //             deferred.reject("Error, No fue posible dar de alta el producto: "+producto.nombre)
          //             console.log("Error");
          //       });
                

          //     })(cont);
          // }
          
          // Promise.all(promisesDelete).then(() => {
          //     angular.element(document.getElementById("indicador_entrada")).scope().sendInventory();
          //     $('#modalLoading').modal('hide')
          //     $("#containerElement").empty();

          //     $("#toastGuardarSalidas").fadeIn();
          //     setTimeout(function(){
          //         $("#toastGuardarSalidas").fadeOut();
          //         window.location = "#inventario_menu";
          //     }, 3000);
          //     console.log("antesde firebase");
          //     return  firebase.database().ref().update(updates);
          // });  

          return  angular.element(document.getElementById("indicador_entrada")).scope().processDataInventory(productosSalidas, firebase, updates);

          
            // productosSalidas.forEach(function(item){
            //     console.log("valores DB ",item );
            //     console.log("valores DB ",item.numPiezas);
            //     console.log("valores DB ",item.idProducto);
            //     var quedan = parseInt(item.existenciaAnterior)+parseInt(item.numPiezas);
            //     var pventa = document.getElementById('pventa'+parseInt(item.idProducto)).value
            //     var pcompra = document.getElementById('quedan'+parseInt(item.idProducto)).value
            //     var idp = item.idProducto;
            //     pventa = pventa.replace("$","");
            //     pcompra = pcompra.replace("$","");

            //     dbSql.makeInDB("UPDATE tb_inventario SET numProdExistencia ="+quedan+ ",precioCompra ="+pcompra+", precioVenta = "+pventa+"  where id ='"+item.idProducto+"'",
            //     [],
            //     function(data1,results){
            //         console.log(results);
            //         if(results.rowsAffected>0){
            //             //TODO SINCRONIZAR
            //             var arrayCondition=["id = ?"];
            //             var arrayDataCondition = [idp];

            //             try{
            //                 console.log("actualizarDetalle");

            //                 var functionSuccess = function(tx, rs) {
            //                     if(rs.rows.length>0){
            //                         angular.element(document.getElementById("indicador_entrada")).scope().sendTPVInventory(rs.rows.item(0),null,null,item.numPiezas,true,true);
            //                     }
            //                 }

            //                 dbSql.makeInDB("SELECT * FROM tb_inventario WHERE id=? ",arrayDataCondition,functionSuccess);
            //             }catch(err){
            //                 console.log(err);
            //             }
            //             //
            //         }
            //     },function(dataError){
            //       console.log("Error ",dataError);
            //     });
            // });

            // angular.element(document.getElementById("indicador_entrada")).scope().sendInventory();

            // $("#containerElement").empty();

            // $("#toastGuardarSalidas").fadeIn();
            // setTimeout(function(){
            //     $("#toastGuardarSalidas").fadeOut();
            //     window.location = "#inventario_menu";
            // }, 3000);
            // console.log("antesde firebase");
            // return  firebase.database().ref().update(updates);
        }
    }
}


       function writeFBInventory(object){
        var ref = firebase.database().ref("movimientosInventario/"+infoService.idTienda);
        var key = ref.child(infoService.idTienda).push().key;
        ref.child(key).set(object);
      }

      function deleteRegistrosInventory(object){
        console.log("para borrar",object);
      }

      function writeOffline(object){
          var timeInMillis = new Date().getTime();
            dbSql.makeInDB(
                 "insert into  tb_movimientos_inventario_offline values ('"+timeInMillis+"','"+JSON.stringify(object)+"') ",
                 [],
                 function(tx, rs){console.log("registro_controller | movimientos offline", rs);},
                 function(err){console.log("Error al crear tabla de offline", err);}
               );
      }

      function writeOnlineFB(object){
        console.log("writefib",object);
            dbSql.makeInDB(
             "select * from  tb_movimientos_inventario_offline ",
             [],
             function(tx, rs){
               var jsonObjects = [];
               var jsonTims = [];
                 var it = rs.rows.length;
                 if(it==0){
                    writeFBInventory(object);
                 }else{
                   for (var i = 0; i < it; i++) {
                    var venta = JSON.parse(rs.rows.item(i).objeto.replace('"{"','{"').replace('"}"','"}'));
                    var tims =rs.rows.item(i).idMovimiento;
                    jsonObjects.push(venta);
                    jsonTims.push(tims);

                    if (i+1 == it) {
                      console.log(jsonObjects);
                      jsonObjects.forEach(function(element,index){
                               writeFBInventory(element);
                          if (index+1 == it) {
                               writeFBInventory(object);
                               deleteRegistrosInventory(jsonTims);
                          }
                      });
                    }
                  }
                }
             },
             function(err){
               console.log("Error al crear tabla de offline", err);
                writeFBInventory(object);
           }
           );
      }


      function deleteRegistrosInventory(object){
        console.log("para borrar",object);
        object.forEach(function(element){
          dbSql.makeInDB(
           "delete  from  tb_movimientos_inventario_offline where idMovimiento ="+element,[],function(tx,rs){
						 console.log("movimiento borrado");
					 },function(err){
						 console.log("error al borrar venta",err);
					 });
        });
      }

  function writeEntradas(objectProduct, index, numPiezas){
    if (parseInt(numPiezas) != 0) {
        var prodPiezas =parseInt( objectProduct.numProdExistencia) -  parseInt(numPiezas);
        var prod = {};
        console.log("objectProduct",objectProduct);
        prod.id = new Date().getTime()+"-"+index;
        prod.fechaHora = getFormattedDate();
        prod.idProducto = objectProduct.id;
        prod.idCajero = 0;
        prod.nombreProducto = objectProduct.nombre;

        prod.precio = objectProduct.precioVenta;
        // (objectProduct.isAgranel === "true" || objectProduct.isAgranel == true)?numPiezas*1000:numPiezas
        prod.numPiezas = parseInt((objectProduct.isAgranel === "true" || objectProduct.isAgranel == true)?numPiezas*1000:numPiezas);
        prod.tipo = 3;
        prod.descripcion = "ENTRADA_PRODUCTO"
        prod.isAgranel = objectProduct.isAgranel;
        if(isNaN(parseInt( objectProduct.numProdExistencia))){
            prod.existenciaAnterior = 0;

        }else{
            prod.existenciaAnterior = parseInt( objectProduct.numProdExistencia);

        }
      //  prod.existenciaAnterior = parseInt( objectProduct.numProdExistencia);
        prod.codigoBarras = objectProduct.codigoBarras;
        prod.precioCompra = objectProduct.precioCompra;
        prod.precioVenta = objectProduct.precioVenta;
        prod.prod = parseInt(objectProduct.id,10);




      //   var newPostKey = firebase.database().ref().child('/Tiendas/'+idTienda+'/salidasInventario/').push().key;
       //
      //   var updates = {};
      //   updates['/Tiendas/'+idTienda+'/salidasInventario/' + newPostKey] = prod;
       //
       //
      //   dbSql.makeInDB("UPDATE tb_inventario SET numProdExistencia ="+prodPiezas+" where id =  "+objectProduct.id+"",
      //   [],
      //   function(data1,results)
      //   {
      //     console.log(results);
      //    });
       //
      //  return firebase.database().ref().update(updates);
      return prod;
    }
  }




  function getFormattedDate() {
      var date = new Date();
      var month = date.getMonth() + 1;
      var day = date.getDate();
      if (month <= 9) {
        month = "0"+month;
      }

      if (day <= 9) {
        day = "0"+day;
      }
      var str = date.getFullYear() + "-" + month + "-" + day + " " +  date.getHours() + ":" + date.getMinutes() + ":" + date.getSeconds();

      return str;
  }

  function setCantidad(){
    var cantidad =0;

    $(".valorSalidas").each(function(index){
      cantidad = cantidad + parseFloat($(this).val());
      document.getElementById('pcantidad').innerHTML = cantidad;

     });

  }

  function  setTotalEntradas(){
    var total = 0;
      $(".valorSalidas").each(function(index){
        var cantidad  = parseFloat($(this).val());
        var preciosub = $("#"+"quedan"+ parseInt($(this).data("producto").id)).val();
        preciosub = preciosub.replace("$","");
        var precio = parseFloat(preciosub);
         total = total +(cantidad*precio);
         total = Math.round(parseFloat(total) * 100) / 100;
          document.getElementById('ptotal').innerHTML = "$"+total;
       });
   }

  function clearScreenEntradas(){
    $(".divProductosEntrada").css("margin-top","26%");
    setTimeout(function() {
      $("#indicador_entrada").css("display","block");
    });
    $("#containerElement").empty();
    document.getElementById('pcantidad').innerHTML = "0";
    document.getElementById('ptotal').innerHTML = "$0";

  }

  function removeItemEntrada(id){
    $("#"+id).remove();
    document.getElementById('pcantidad').innerHTML = "0";
    document.getElementById('ptotal').innerHTML = "$0";
    setCantidad();
    setTotalEntradas();
  }




    function validateFormatEntradas(){
         var toValidate = true;
           $(".valorSalidas").each(function(index){
             var id = $(this).data("producto").id.toString()

             var validate = $("#inpprodid"+id).val();
             var compra = $("#quedan"+id).val();
             var venta = $("#pventa"+id).val();

             if(parseFloat(compra) > parseFloat(venta)){
               toValidate = false;
             }
             if (validate == 0 || compra == 0||  venta== 0) {
               toValidate = false;
             }

             if(String(validate).includes("-") || String(compra).includes("-") || String(venta).includes("-") ){
                toValidate =  false;
              }
             if(validate == ""|| compra == "" || venta == "" ){
                toValidate =  false;
              }

             if(((($(".valorSalidas").length)-1)  == index) && toValidate){
                 getAndWriteFBEntradas();
                }else if((($(".valorSalidas").length)-1)  == index){
                  toast("Precio de compra, venta o cantidad erróneos");
                }
             });

       }
