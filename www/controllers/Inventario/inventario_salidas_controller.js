var conection = false;
app.controller('salidasInventarioController', function($scope, $parse,$location, $rootScope,factoryDownload,$modalVM,$scanCB){

  $rootScope.prodNuevo = {};
  $scope.costo=0;
  $scope.piezas=0;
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
        var numProdExistencia=rx.rows[i].numProdExistencia;
        if(rx.rows[i].isAgranel=="true"||rx.rows[i].isAgranel==true){
            numProdExistencia=numProdExistencia/1000;

        }
        piezas+=numProdExistencia;
        costo+=(numProdExistencia*rx.rows[i].precioCompra);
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

    $scope.sendTPVInventory = function(objProduct,enInventario,arrayUMV,numPiezasSalida){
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
        /**/objProd.isEnInventario = typeof enInventario=="undefined"||enInventario==null?true:enInventario;//objProduct.;//": "true",
        /**/objProd.isEnInventarioMayorista = false;//": "false",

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

        var functionSuccess = function(){
            if((objProd.isAgranel == "true" || objProd.isAgranel == true) && arrayUMV && arrayUMV.length > 0){
                $scope.sendTPVPsus(objProduct,arrayUMV);
            }else{
                //SE AGREGA REGISTRO PARA CONTROLAR SINCRONIZACION DESDE EL SERVIDOR
                var inventory ={};
                inventory.type="existencia";
                inventory.timeStamp=fecha;
                inventory.object=objProd;
                inventory.object.NumProdExistencia = numPiezasSalida;

                //Guardar Inventario para sincronizar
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
        }
        dbSql.insertRow("Synchronization", objSinc, functionSuccess);
        //refrescar favoritos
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
$scope.productos = Array();

// $rootScope.backHeader=function(){
//     window.location = "#inventario_menu";
//   }
$rootScope.backHeader=function(){
    window.location = "#inventario_menu";
  }


  function salidasReady(){

    dev_height = screen.height;
    $("#salidatitulo").css("height",parseInt(dev_height*.14));

    conection =   $rootScope.networkStatusConnection;
    $rootScope.objSearchResult=[];
    $rootScope.objSearchResultSecond=[];
    $rootScope.textSearchProduct="";
    $rootScope.msgRespSearchProd="";
    $rootScope.respSearchProductShow = false;
    setCantidadSalidas();
    setTotal();

    $scope.$apply();
    $rootScope.$apply();
    $scope.tipoSalida = tipoSalida;
    // $(".subtitulo-salida").append(tipoSalida);


    };


    //Metodo que se dispara al escanear un producto
    $rootScope.buscarProductoEscaneado = function(codigoDeBarras){
        getallProducts(processProducts,codigoDeBarras);
    };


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
      doProducts([selectedObject]);
      $rootScope.objSearchResult=[];
      $rootScope.objSearchResultSecond=[];
      $rootScope.textSearchProduct="";
      $rootScope.msgRespSearchProd="";
      $rootScope.respSearchProductShow = false;
      $scope.$apply();
      $rootScope.$apply();
  }

  $scope.openModalDescartar = function()
  {
    if($('.valorSalidas').length != 0 ){
      dataModal ={
      	buttonCloseModal: true, //Indica si la modal tendra el boton de cerrar
      	blockModal:false,//Indica si desean que no se cierre la modal al dar ESC, o dar click fuera de la modal (Si es true solo se cerrara con boton cerrar o Aceptar)
      	title: "DESCARTAR CAMBIOS", //Titulo modal (No obligatorio)
      	image: "img/general/modales/icono_eliminar.svg", //Imagen modal (No obligatorio)
      	texto: "¿Desea limpiar sus ajustes?", //id del template de la modal
        activeButtonAcept:true,
        activeButtonCancel:true,
      	functionAcept: $scope.clearSalidas, //callback que se ejecutara al dar el boton aceptar (No es obligatorio)
      }

      $modalVM.confirm(dataModal);
    }
  }

  $scope.clearSalidas = function()
  {
    clearScreen();
    $modalVM.close(2);
  }

  $scope.openModalSalida = function()
  {
    if($('.valorSalidas').length != 0 ){
      dataModal ={
      	buttonCloseModal: true, //Indica si la modal tendra el boton de cerrar
      	blockModal:false,//Indica si desean que no se cierre la modal al dar ESC, o dar click fuera de la modal (Si es true solo se cerrara con boton cerrar o Aceptar)
      	title: "GUARDAR SALIDAS", //Titulo modal (No obligatorio)
      	image: "img/general/modales/icono_eliminar.svg", //Imagen modal (No obligatorio)
      	texto: "¿Desea limpiar sus ajustes?", //id del template de la modal
        activeButtonAcept:true,
        activeButtonCancel:true,
      	functionAcept: $scope.generarSalida, //callback que se ejecutara al dar el boton aceptar (No es obligatorio)
      }

      $modalVM.confirm(dataModal);
    }
  }

  $scope.generarSalida = function()
  {
    validateFormat();
    $modalVM.close(2);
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
  								//TODO 	$rootScope.searchGeneral = $rootScope.objSearchResult + $rootScope.SearchBaseSec();

  								}else{
  									$rootScope.SearchBaseSec();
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

    	$scope.aceptarAgregarAlInventario = function(showDetalle){
    		document.activeElement.blur();
    		if(showDetalle || $scope.validateNewProduct()){

    			console.log("El id del producto es el codigo de Barras");


    			var productoNuevo = {
    				"id": (($scope.prodNuevo.id)? ($scope.prodNuevo.id)+"" : $scope.prodNuevo.SKU+""),
    			    "nombre": $scope.prodNuevo.nombre,
    			    "descripcion": $scope.prodNuevo.nombre,
    			    // "idUnidadDeMedida" : parseInt($scope.prodNuevo.unidadMedida),
    			    "idUnidadDeMedida" : (($scope.prodNuevo.isAgranel) ? parseInt($scope.prodNuevo.unidadMedida) : 10000),
    			    "cantidad" : 0,//???????????
    				"idSubcategoria": (($scope.prodNuevo.isAgranel) ? parseInt($scope.prodNuevo.categoria) : 10000),
    			    "idFabricante": "77", //?????
    	    		"pathSmallBitmap" : "productos/"+$scope.prodNuevo.SKU+".png",
    			    "codigoBarras": $scope.prodNuevo.SKU,
    			    "precioCompra": parseFloat($scope.prodNuevo.preciocompra),
    			    "precioVenta": parseFloat($scope.prodNuevo.precioventa),
    			    "isMultiprod": false,//???????
    			    "isAgranel": (($scope.prodNuevo.isAgranel) ? $scope.prodNuevo.isAgranel : false),
    			   	"forzarPrecio": (($scope.prodNuevo.forzarPrecio)? $scope.prodNuevo.forzarPrecio : false),
    				"idDistribuidorExterno":(($scope.prodNuevo.distribudor != "" ) ? $scope.prodNuevo.distribudor : 0),
    			    "idDistribuidorVM":"",
    				"existenciaMinima":0,
    			    "existenciaOptima":0,
    			    // "numProdExistencia": parseFloat($scope.prodNuevo.cantidad*1000),
    			    "numProdExistencia": (($scope.prodNuevo.isAgranel) ? (parseFloat($scope.prodNuevo.cantidad)*1000) : parseFloat($scope.prodNuevo.cantidad)),
    			    "rotacion": 0,
    			    "favorito": false
    			};
    		    console.log("objProduct Nuvo ",productoNuevo);
    			factoryDownload.service4(productoNuevo.pathSmallBitmap);

    				var functionSuccess = function(rs,rt){
    					console.log("RESPUESTA INSERT  ",rs,rt);

    					var arrayUMV = [];
    					$rootScope.arrayUnidaMedida;

    					console.log("$scope.rows_granel",$scope.rows_granel);
    					var arrayGranel= $scope.rows_granel;
    				    if(arrayGranel.length>0){
    							// arrayUMV.push({
    					    //         idProducto: String(productoNuevo.id),
    					    //         idUM: productoNuevo.idUnidadDeMedida,
    					    //         cantidad:1
    							// });

    							for(var i = 0; i < arrayGranel.length; i++) {
    								var objUMV = {
    												id: (arrayGranel[i].idUnidad) ? arrayGranel[i].idUnidad : -1,
    						            idProducto: String(productoNuevo.id),
    						            idUM: arrayGranel[i].id,
    						            cantidad:(1*parseFloat(arrayGranel[i].cantidad)).toFixed(3)
    								};

    								arrayUMV.push(objUMV);

    								// $rootScope.arrayUnidaMedida = arrayUMV ;

    							}

    							console.log("arrayUMV",arrayUMV);
    							$rootScope.ban_granel;

    							if($rootScope.ban_granel != true){

    								var fsuccessAumv = function(st,rt){
    										console.log("success insert UMV");
    										$scope.prodNuevo = {};
    										$("#prod_granel").is(":checked")
    										// $scope.rows_granel=[];
    										// $scope.unit_gran=[];

    										// factoryCatalog.service6();

    									}
    									dbSql.insertArrayRows("tb_granel_salida_vm",arrayUMV,fsuccessAumv);


    							}


    				    }
    					console.log("Enviando sincronizacion al inventario...");

    					$scope.sendTPVInventory(productoNuevo,null,arrayUMV,productoNuevo.numProdExistencia);//Enviar Producto Nuevo
    					if (!$scope.$$phase) $scope.$apply();

    				};
            doProducts([productoNuevo]);
    			dbSql.insertRow("tb_inventario",productoNuevo, functionSuccess);


    			setTimeout(function(){
    				$scope.modalNuevoProductoClose();

    				$scope.cleanFields();

    				$scope.ordenarInventario(false);
    			}, 200);

    			if(showDetalle){
    				productoNuevo.path = storeImages+productoNuevo.pathSmallBitmap;
    				// productoNuevo.profit = parseFloat(productoNuevo.precioVenta) - parseFloat(productoNuevo.precioCompra);
    				$scope.detalleProducto(productoNuevo);

    			}



    		}else{
    			if(parseFloat($("#modal-nuevo-producto #new_product_buy_price").val()) != "NaN" &&  parseFloat($("#modal-nuevo-producto #new_product_sell_price").val()) != "NaN" &&
    				parseFloat($("#modal-nuevo-producto #new_product_buy_price").val()) > parseFloat($("#modal-nuevo-producto #new_product_sell_price").val())){
    				$scope.messageShow(" <strong>¡Ups!</strong> El precio de Compra no puede ser mayor que el precio de Venta.");
    				console.log("Error, llene todos los campos");
    			}else{
    				$scope.messageShow(" <strong>¡Ups!</strong> Valide la información de todos los campos.");
    				console.log("Error, llene todos los campos");
    			}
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



  document.addEventListener("deviceready", salidasReady, false);

  function getallProducts(callback, producto ){
    dbSql.makeInDB("SELECT * FROM tb_inventario where nombre like  '%"+producto+"%' or codigoBarras like  '%"+producto+"%' ",
    [],
    function(data1,results)
    {
      console.log("successdb",results);
      if (results.rows.length == 0) {
        //  $scope.searchProductWithServiceSalidas(producto, producto, function(){
        //   console.log("error al buscar");
        //
        //
        // }, function(data){
        //   console.log("successdb2");
        //
        //   console.log("eldata",data);
        // // $scope.productoNuevo(data)
          $scope.messageShow("<strong>¡Ups!</strong> Producto no encontrado",'3000');
        // });
      }else{
        callback(results);
      }
    }, function(){

      // $scope.searchProductWithServiceSalidas(producto, producto, function(){
      //   console.log("error al buscar");
      //
      //
      // }, function(data){
      //   console.log("successdb2");
      //
      //   console.log("eldata",data);
      //   // $scope.productoNuevo(data)
        $scope.messageShow("<strong>¡Ups!</strong> Producto no encontrado",'3000');
      // });

    });
  }





  function processProducts(products){
    $scope.productos  = products.rows;
    doProducts(products.rows);
   }



   $scope.productoNuevo = function (object){

     $rootScope.prodNuevo.SKU = object.codigoBarras;
     $rootScope.prodNuevo.nombre = object.nombre;
     $rootScope.prodNuevo.preciocompra = object.precioCompra;
     $rootScope.prodNuevo.precioventa = object.precioVenta;

     $('#object-content').data('object',JSON.stringify(object));
     $rootScope.$apply();
     $('#modal-nuevo-producto').modal('show');
     $rootScope.$apply();
   }

   $rootScope.guardarProductoNuevo = function(){
       var precioCompra = $rootScope.prodNuevo.preciocompra;
       var precioVenta = $rootScope.prodNuevo.precioVenta;
       var cantidad = $rootScope.prodNuevo.cantidad;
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
            // $scope.sendTPVInventory(dataObject,null,null);//Enviar Producto Nuevo


            //  dbSql.makeInDB("INSERT INTO   tb_inventario [(cantidad, codigoBarras, descripcion,forzarPrecio,isAgranel,isMultiprod,nombre,numProdExistencia,pathSmallBitmap,precioCompra,precioCompraMercado,precioVenta,precioVentaMercado,productoEnCero,rotacion, id)] VALUES ("+cantidad+","+dataObject.codigoBarras+","+dataObject.descripcion+",'false',,'false',"+dataObject.nombre+","+dataObject.numProdExistencia+",productos/"+dataObject.codigoBarras+".png,"+dataObject.precioCompra+",null,"+dataObject.precioVenta+",null,'false',0,"+dataObject.codigoBarras)+";",
            //   [],
            //   function(data1,results)
            //   {
            //     console.log("producto agregado correctamente ",results);
            //     doProducts([dataObject]);
            //   },function(dataError){
            //     console.log("producto Error ",dataError );
            //     console.log("producto Error ",error2 );
            //   });


       }

     }

   $scope.searchProductWithServiceSalidas =   function  (sku, name, failFunction, funcitonSuccess){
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
                       console.log("objProduct Nuvo ",objProduct);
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





});


// function incremValue(id){
//   var elemntEdit = document.getElementById(id);
//    var val = parseInt(elemntEdit.val());
//       val = val+1;
//
//       if (val <= ) {
//         elemntEdit.edit(val);
//         setCantidadSalidas()
//         setTotal()
//
//       }
//
// }

function productDisplay(codigoBarras){
  var result = false;
  $(".valorSalidas").each(function(index){
      if ($(this).data("producto").codigoBarras.toString() == codigoBarras.toString()) {
       var id = $(this).data("producto").id.toString()
       var valchange = parseInt($("#inpprodid"+id).val());
           valchange = valchange +1;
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
      var porcentajeRestantePantalla = 100-(porcentajeHeader+porcentajeTarjeta+10);
      if(porcentajeRestantePantalla<=porcentajeFooter){
        $('.menu_footer_new').hide();
      }
    }
    if(!hide){
      $('.menu_footer_new').show();
    }
  },500);
}

function doProducts(objectProduct){

        if(objectProduct.length == 0){
            alert("El producto no está dado de alta en tu inventario");
            return;
        }


      $("#indicador_entrada").css("display","none");
      $("#mensaje-inst").css("display","none");
      $("#salidatitulo").css("display","none");
      $(".divProductosSalidas").css("margin-top","0px");
      //$("#containerElement").empty();
      var container = document.getElementById("containerElement");

      for (var i = 0; i < objectProduct.length; i++) {
         if (productDisplay(objectProduct[i].codigoBarras)) {
            return ;
        }else if(objectProduct[i].numProdExistencia <= 0){
          toast("<strong>¡Upss  No puedes dar de baja mas productos de los que tienes en tu inventario!</strong>",'3000');
        }else{

             var genRow = document.createElement("div");
                genRow.setAttribute("class","row productos-container")
                genRow.setAttribute("id","productosContainer"+objectProduct[i].id)


          var spanClose =  document.createElement("div");
              spanClose.setAttribute("class","close-elements");
              spanClose.setAttribute("id","close");
              spanClose.setAttribute("onclick","removeItemSalidas('productosContainer"+objectProduct[i].id+"')");
              //spanClose.style.background = "url('../img/cacelar.svg')";


            var x3Img = document.createElement("div");
                x3Img.setAttribute("class","col-xs-3");
                x3Img.setAttribute("style","height: 100%;padding: 0;");
            var centerImg = document.createElement("center");
            var img = document.createElement("img");
            var urlPath = cordova.file.dataDirectory+objectProduct[i].pathSmallBitmap
                img.setAttribute("src",urlPath);
                 img.setAttribute("onerror","this.src='img/general/inventory/productos_1.png'");
                img.setAttribute("class","img-responsive center-block  img-inventario-salida");

            var x9Data = document.createElement("div");
              x9Data.setAttribute("class","col-xs-9 ");
              if (angular.element(document.getElementById("trigger")).scope().isTPV || angular.element(document.getElementById("trigger")).scope().isGhia) {
                x9Data.setAttribute("style","  margin-top: 0%; ");
              }else{
                x9Data.setAttribute("style","  margin-top: -6%; ");
              }

            var pName = document.createElement("p");
                pName.setAttribute("class","txt_ninventario ng-binding");
                pName.innerHTML = objectProduct[i].nombre;

            var x4Int = document.createElement("div");
                x4Int.setAttribute("class","col-xs-4");
                x4Int.setAttribute("style","margin: 0; padding: 0;");

            var pQueda = document.createElement("p");
                pQueda.setAttribute("class","inventario-detalle colorGeneral");
                pQueda.setAttribute("style","text-align: center; margin: 0;font-weight: bolder;");
                pQueda.innerHTML ="TE QUEDAN" ;

           var pQuedaVal = document.createElement("p");
               pQuedaVal.setAttribute("class","ng-binding ng-scope itemsExistByProd");
               pQuedaVal.setAttribute("id","itemsExistByProd"+objectProduct[i].id);
               pQuedaVal.setAttribute("data-producto",JSON.stringify(objectProduct[i]));

               pQuedaVal.setAttribute("style","font-weight: bold; font-size: 3.5em; text-align: center;");
               pQuedaVal.innerHTML =  (objectProduct[i].isAgranel === "true" || objectProduct[i].isAgranel == true)?objectProduct[i].numProdExistencia/1000:objectProduct[i].numProdExistencia;

          var x8Data = document.createElement("div");
              x8Data.setAttribute("class","col-xs-8");

          var pBaja = document.createElement("p");
              pBaja.setAttribute("class","inventario-detalle colorGeneral");
              pBaja.setAttribute("style","text-align: center;font-weight: bolder;");
              pBaja.innerHTML = "DAR DE BAJA";

          var rowCantidad = document.createElement("div");
              rowCantidad.setAttribute("class","row");



              var btnContainer1 =  document.createElement("div");
              btnContainer1.setAttribute("class","col-xs-3 out-padding");
              if (angular.element(document.getElementById("trigger")).scope().isTPV || angular.element(document.getElementById("trigger")).scope().isGhia) {
                btnContainer1.setAttribute("style","text-align: right;  margin-top: -3%;");
              }else{
                btnContainer1.setAttribute("style","text-align: right;  margin-top: 3%;");
              }

              var btnIncr = document.createElement("div");
                   btnIncr.setAttribute("id","incprodid"+objectProduct[i].id);
                  btnIncr.setAttribute("class","button-salidas incrementarSalida");
                  btnIncr.setAttribute("onclick","incremValue(inpprodid"+objectProduct[i].id+",itemsExistByProd"+objectProduct[i].id+");");
                  btnIncr.setAttribute("style","background: url('./img/{{$root.proyect}}/Inventory/plus_mod_icon.svg'");

            var center1= document.createElement("center");
            var p = document.createElement("p");
            //p.setAttribute("style","font-size: 2em; font-weight: lighter;");

            //p.style.background = " url('img/mas.svg')";
            center1.appendChild(p);
            btnIncr.appendChild(center1)




              var inpContainer = document.createElement("div");
                  inpContainer.setAttribute("class","col-xs-6 out-padding");


             var inpIncr = document.createElement("input");
                inpIncr.setAttribute("type","number");
                inpIncr.setAttribute("value","1");
                inpIncr.setAttribute("id","inpprodid"+objectProduct[i].id);
                inpIncr.setAttribute("class"," input-salidas valorSalidas");
                inpIncr.setAttribute("data-producto",JSON.stringify(objectProduct[i]));
                inpIncr.setAttribute("onfocusout","validateHideFooter(false);");
                inpIncr.setAttribute("onfocus","validateHideFooter(true);");
                inpIncr.setAttribute("style","width: 100%; text-align: center;font-size: 2em; ");


            var btnContainer2 =  document.createElement("div");
            btnContainer2.setAttribute("class","col-xs-3 out-padding");
            if (angular.element(document.getElementById("trigger")).scope().isTPV || angular.element(document.getElementById("trigger")).scope().isGhia) {
              btnContainer2.setAttribute("style","margin-top:-3%;");

            }else{
              btnContainer2.setAttribute("style","margin-top:3%;");

            }



                var btnIncr2 = document.createElement("div");
                    btnIncr2.setAttribute("id","decprodid"+objectProduct[i].id);
                    btnIncr2.setAttribute("class","button-salidas decrementarSalidas");
                    btnIncr2.setAttribute("onclick","decremValue(inpprodid"+objectProduct[i].id+");");
                    btnIncr2.setAttribute("style","background: url('./img/{{$root.proyect}}/Inventory/minus_mod_icon.svg'");



                    var center2= document.createElement("center");
                    var p2 = document.createElement("p");
                //    p2.setAttribute("style","font-size: 2em; font-weight: bolder;");




//                    p2.style.background = " url('./img/menos.svg')";
                    center2.appendChild(p2);
                    btnIncr2.appendChild(center2)

                btnContainer1.appendChild(btnIncr2);
                inpContainer.appendChild(inpIncr);
                btnContainer2.appendChild(btnIncr);

                rowCantidad.appendChild(btnContainer1);
                rowCantidad.appendChild(inpContainer);
                rowCantidad.appendChild(btnContainer2);

                x8Data.appendChild(pBaja);
                x8Data.appendChild(rowCantidad);

                x4Int.appendChild(pQueda);
                x4Int.appendChild(pQuedaVal);
                x9Data.appendChild(pName);
                x9Data.appendChild(x4Int);
                x9Data.appendChild(x8Data);

                centerImg.appendChild(img);
                x3Img.appendChild(centerImg);

                genRow.appendChild(spanClose);
                genRow.appendChild(x3Img);
                genRow.appendChild(x9Data);



                container.appendChild(genRow);
                var clearBoth = document.createElement("div");
                    clearBoth.setAttribute("style","clear:both");
                    container.appendChild(clearBoth);
        }
       }
       //
     setCantidadSalidas();
        setTotal();
       //$rootScope.objSearchResult=[];
      //  $rootScope.objSearchResultSecond=[];
      //  $rootScope.textSearchProduct="";
      //  $rootScope.msgRespSearchProd="";
      //  $rootScope.respSearchProductShow = false;
      //  if (!$scope.$$phase) $scope.$apply();
      //  $rootScope.$apply();
      $('.input-salidas').bind("change", function() {
        console.log("bind");
        setCantidadSalidas();
        setTotal();
          });
      // $(".input-salidas").keypress(function (e) {
      //   console.log("press");
      //
      //     console.log("ssssss!",e.keyCode);
      //      if (e.which != 8 && e.which != 0 && (e.which < 48 || e.which > 57)) {
      //         return false;
      //       }
      //    });
      //
      //    $(".input-salidas").keydown(function (e) {
      //      console.log("down");
      //
      //
      //         if (e.which != 8 && e.which != 0 && (e.which < 48 || e.which > 57) || e.which == 229) {
      //            return false;
      //          }
      //       });
}


// $('.input-salidas').bind("change", function() {
//   console.log("bind");
//
//   setCantidadSalidas();
//   setTotal();
//     });
// $(".input-salidas").keypress(function (e) {
//   console.log("press");
//
//
//     console.log("ssssss!",e.keyCode);
//      if (e.which != 8 && e.which != 0 && (e.which < 48 || e.which > 57)) {
//         return false;
//       }
//    });
//
//    $(".input-salidas").keydown(function (e) {
//
//
//         if (e.which != 8 && e.which != 0 && (e.which < 48 || e.which > 57) || e.which == 229) {
//            return false;
//          }
//       });
function incremValue(id,idComp){
  var elemntEdit = $("#"+id.id);
  var elemntEdit2 = document.getElementById(idComp.id);
  var val = parseInt(elemntEdit.val());
  var val2 = parseInt(elemntEdit2.innerHTML);
      val = val+1;

      if (val <= val2) {
        elemntEdit.val(val);
        setCantidadSalidas();
        setTotal();
      }else{
        toast("<strong>¡Upss  No puedes dar de baja mas productos de los que tienes en tu inventario!</strong>",'3000');
      }
}

function decremValue(id){
  var elemntEdit = $("#"+id.id);
  var val = parseInt(elemntEdit.val());
      val = val-1;
      if (val <= 0) {
        val = 0;
      }
      elemntEdit.val(val);
      setCantidadSalidas();
      setTotal();
}

function writeSalidas(objectProduct, index, numPiezas){
  if (parseInt(numPiezas) != 0) {
      var prodPiezas =parseInt( objectProduct.numProdExistencia) -  parseInt(numPiezas);
      var prod = {};
      prod.id = new Date().getTime()+"-"+index;
      prod.fechaHora = getFormattedDate();
      prod.idProducto = objectProduct.id;
      prod.idCajero = 0;
      prod.nombreProducto = objectProduct.nombre;
      prod.precio = objectProduct.precioVenta;
      // (objectProduct.isAgranel === "true" || objectProduct.isAgranel == true)?numPiezas*1000:numPiezas;
      prod.numPiezas = parseInt((objectProduct.isAgranel === "true" || objectProduct.isAgranel == true)?numPiezas*1000:numPiezas);
      switch (tipoSalida) {
        case "Personal": prod.tipo = 1;
                  prod.descripcion = "SALIDA_INVENTARIO_CONSUMO"
          break;
        case "Caduco": prod.tipo = 2;
        prod.descripcion = "SALIDA_INVENTARIO_CADUCO"
          break;
        case "Merma": prod.tipo = 4;
        prod.descripcion = "SALIDA_INVENTARIO_MERMA"
          break;
        case "Otro": prod.tipo = 3;
        prod.descripcion = "SALIDA_INVENTARIO_OTRO"
          break;
        default:   prod.tipo = 3;   prod.descripcion = "SALIDA_INVENTARIO_OTRO"

      }
      // prod.tipo = 3;
      // prod.descripcion = "SALIDA_INVENTARIO_OTRO"
      prod.isAgranel = objectProduct.isAgranel;
      prod.existenciaAnterior = parseInt( objectProduct.numProdExistencia);
      prod.favorito = objectProduct.favorito;


      console.log("salidaaa",objectProduct);
      console.log("salidaaa",prod);

      if(conection){

          var  objectPush = {};
          objectPush.movilId = parseInt(infoService.idUsuarioOrigen,10);
          objectPush.codigoBarras = objectProduct.codigoBarras;
          objectPush.prodId = parseInt(objectProduct.id,10);
          console.log("is agrabnel salida ",objectProduct.isAgranel);
          if (objectProduct.isAgranel == "true" || objectProduct.isAgranel == true) {
            objectPush.cantidad = -1*(prod.numPiezas/1000);
            objectPush.productoGranel =true;
          }else {
            objectPush.cantidad = -1*(prod.numPiezas);
            objectPush.productoGranel = false;

          }
          objectPush.precioCompra = objectProduct.precioCompra;
          objectPush.precioVenta = objectProduct.precioVenta;
          objectPush.nombre = prod.nombreProducto;
          objectPush.tipo = 4;
          objectPush.timeStamp = firebase.database.ServerValue.TIMESTAMP;
          objectPush.procesado = false;
          objectPush.favorito = objectProduct.favorito;
          writeOnlineSalidasFB(objectPush);

      }else{
        var  objectPush = {};
        objectPush.movilId = parseInt(infoService.idUsuarioOrigen,10);
        objectPush.codigoBarras = objectProduct.codigoBarras;
        objectPush.prodId = parseInt(objectProduct.id,10);
        if (objectProduct.isAgranel == "true" || objectProduct.isAgranel == true ) {
          objectPush.cantidad = -1*(prod.numPiezas/1000);
          objectPush.productoGranel =true;

        }else {
          objectPush.cantidad = -1*(prod.numPiezas);
          objectPush.productoGranel =false;

        }
        objectPush.precioCompra = objectProduct.precioCompra;
        objectPush.precioVenta = objectProduct.precioVenta;
        objectPush.nombre = prod.nombreProducto;
        objectPush.tipo = 4;
        objectPush.timeStamp = firebase.database.ServerValue.TIMESTAMP;
        objectPush.procesado = false;
        objectPush.favorito = objectProduct.favorito;


          writeOfflineSalidas(objectPush);
      }


    //  var newPostKey = firebase.database().ref().child('/Tiendas/'+idTienda+'/salidasInventario/').push().key;
    //
    //  var updates = {};
    //  updates['/Tiendas/'+idTienda+'/salidasInventario/' + newPostKey] = prod;
    // 2692
    //
    //  dbSql.makeInDB("UPDATE tb_inventario SET numProdExistencia ="+prodPiezas+" where id =  "+objectProduct.id+"",
    //  [],
    //  function(data1,results)
    //  {
    //    console.log(results);
    //   });
    //
    // return firebase.database().ref().update(updates);
    return prod;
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

function writeOfflineSalidas(object){
  var timeInMillis = new Date().getTime();
     dbSql.makeInDB(
          "insert into  tb_movimientos_inventario_offline values ('"+timeInMillis+"','"+JSON.stringify(object)+"') ",
          [],
          function(tx, rs){console.log("registro_controller | movimientos offline", rs);},
          function(err){console.log("Error al crear tabla de offline", err);}
        );

}

function writeOnlineSalidasFB(object){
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
             var venta = JSON.parse(rs.rows[i].objeto.replace('"{"','{"').replace('"}"','"}'));
             var tims =rs.rows[i].idMovimiento;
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

function setCantidadSalidas(){
  var cantidad =0;

  $(".valorSalidas").each(function(index){
	var valorSalidaRegistro;
	if($(this).data('producto').isAgranel)
		valorSalidaRegistro =parseFloat($(this).val());
	else
		valorSalidaRegistro =parseInt($(this).val());

    var valMax = $('#itemsExistByProd'+$(this).data('producto').id).html();


	if($(this).data('producto').isAgranel)
		valMax =parseFloat(valMax);
	else
		valMax =parseInt(valMax);

      if (valorSalidaRegistro > valMax) {
        toast(" No puedes dar de baja mas productos de los que tienes en tu inventario!",2000);
        $(this).val(valMax);
        setCantidadSalidas();
        setTotal();
        return false;
      }

     if (valorSalidaRegistro < 0) {
      toast("Cantidad Invalida",2000);
      $(this).val("1")
      setCantidadSalidas();
      setTotal();
      return false;
    }
    cantidad = cantidad + valorSalidaRegistro;
    console.log("cantidad",cantidad);
    if (isNaN(cantidad)) {
      document.getElementById('pcantidad').innerHTML = "0";
      toast("Cantidad Invalida",2000);
      $(this).val("1")
      setCantidadSalidas();
      setTotal();
    }else{
      document.getElementById('pcantidad').innerHTML = cantidad;
    }
   });
}

function  setTotal(){
  var total = 0;
  $(".valorSalidas").each(function(index){
    var cantidad  = parseFloat($(this).val());
    var precio = parseFloat($(this).data("producto").precioCompra);
    total = total +(cantidad*precio);
    total = Math.round(parseFloat(total) * 100) / 100;
      document.getElementById('ptotal').innerHTML = "$"+total;
   });

 }

function clearScreen(){
  $(".divProductosSalidas").css("margin-top","26%");
  setTimeout(function() {
    $("#salidatitulo").css("display","block");
  });
  $("#containerElement").empty();
  document.getElementById('pcantidad').innerHTML = "0";
  document.getElementById('ptotal').innerHTML = "$0";
  $("#indicador_entrada").css("display","none");

}

function removeItemSalidas(id){
  $("#"+id).remove();
  document.getElementById('pcantidad').innerHTML = "0";
  document.getElementById('ptotal').innerHTML = "$0";
  setCantidadSalidas();
  setTotal();
}


function getAndWriteFB(){
  var productosSalidas = [];
  var productosTotal = 0;
  var productosCosto = 0;
  var salidasInventarioConsolidado = {};
  var stopExecution = 0;

  if ($(".valorSalidas").length != 0) {

    productosTotal = $(".valorSalidas").length;
  $(".valorSalidas").each(function(index){

      var elemntEdit = parseFloat($(this).val());
      var val = parseFloat($(this).data("producto").numProdExistencia);
       if (val < elemntEdit) {
        toast("<strong>¡Upss  No puedes dar de baja mas productos de los que tienes en tu inventario!</strong>",'3000');
        return false;
      }

  });

    $(".valorSalidas").each(function(index){
      if (parseInt($(this).val()) != 0 ) {
        productosSalidas.push(writeSalidas($(this).data("producto"),index,$(this).val()));
      }else{
        toast("Productos sin cantidad de salidas",2000);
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
      // document.getElementById('mensajeModalSalidas').innerHTML = "Salidas Registradas Correctamente";
    //  document.getElementById('myModal').style.display = "block";

      var newPostKey = firebase.database().ref().child('/Tiendas/'+idTienda+'/salidasInventario/').push().key;
      //
        var updates = {};
       updates['/Tiendas/'+idTienda+'/salidasInventario/' + newPostKey] = salidasInventarioConsolidado;


        productosSalidas.forEach(function(item) {
         if (item.existenciaAnterior == 0) {
            var entradasConsolidad = {};
           entradasConsolidad.fechaHora = getFormattedDate();
           entradasConsolidad.totalProductos = item.numPiezas;
           entradasConsolidad.costoProductos = parseFloat(item.numPiezas*item.precio);
           entradasConsolidad.productos = [item];
           entradasConsolidad.totalGeneral = item.numPiezas;
           var newPostKeyEntradas = firebase.database().ref().child('/Tiendas/'+idTienda+'/entradasInventario/').push().key;
           updates['/Tiendas/'+idTienda+'/entradasInventario/' + newPostKeyEntradas] = entradasConsolidad;


         }else{
           console.log("valores DB ",item.numPiezas);
           console.log("valores DB ",item.idProducto);
           var quedan = parseInt(item.existenciaAnterior)-parseInt(item.numPiezas);
           var idp = item.idProducto;

           dbSql.makeInDB("UPDATE tb_inventario SET numProdExistencia ="+quedan+ " where id =  '"+idp+"'",
            [],
            function(data1,results)
            {
              console.log(results);
              if(results.rowsAffected > 0){
              //TODO SINCRONIZAR
              var arrayCondition=["id = ?"];
              var arrayDataCondition = [idp];
              try{
                console.log("actualizarDetalle");

                var functionSuccess = function(tx, rs) {
                  if(rs.rows.length>0){
                    console.log("producto Enviado ",item);
                    angular.element(document.getElementById("indicador_entrada")).scope().sendTPVInventory(rs.rows.item(0),null,null,(parseInt(item.numPiezas)*-1));
                  }
                }

                dbSql.makeInDB("SELECT * FROM tb_inventario WHERE id=? ",arrayDataCondition,functionSuccess);
               }catch(err){
                console.log(err);
              }
              //
            }
            },function(dataError){
              console.log("Error db",dataError);
            });
         }
       });

       $("#containerElement").empty();
       $("#toastGuardarSalidas").fadeIn();
      setTimeout(function(){
         $("#toastGuardarSalidas").fadeOut();
        window.location = "#inventario_menu";
      }, 3000);
      console.log("antesde firebase");
      return firebase.database().ref().update(updates);
    }
  }
}




   function toast(msg,time){
     $(".div_error_message").html(msg);
     navigator.vibrate(60);
     $(".div_error").slideDown( "slow" );
     var tiempo = 4000;
     if(time) tiempo = time;
     setTimeout(function(){
       $(".div_error").slideUp( "slow" );
     }, tiempo);
   }

   function validateFormat(){
     var toValidate = true;
       $(".valorSalidas").each(function(index){
         var id = $(this).data("producto").id.toString()
         var validate = $("#inpprodid"+id).val()
         if(validate.includes("-")){
            toValidate =  false
          }
         if(validate == ""){
            toValidate =  false
          }
         if(((($(".valorSalidas").length)-1)  == index) && toValidate){
             getAndWriteFB();
            }else if((($(".valorSalidas").length)-1)  == index){
              toast("Error de algo  ");
            }
         });

   }


/*

*/
