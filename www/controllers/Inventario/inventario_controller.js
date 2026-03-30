app.controller('inventarioController',["$scope", "$location", "$rootScope", "factoryDownload","$recursosVM","$s3Service","s3ImagePath","DatecsPrinter","$q",  "$printService", "$scanCB",function($scope, $location, $rootScope, factoryDownload,$recursosVM,$s3Service,s3ImagePath,DatecsPrinter,$q, $printService, $scanCB){

  //INIT
  $rootScope.textSearchProduct="";
  $scope.productos=[];
  $scope.units = [];
  $scope.costo = 0;
  $scope.piezas = 0;
  $rootScope.countCaracterSearch=0;
  $scope.noMoreProducts=false;
  $scope.previewPhoto="";
  $scope.prodNuevo={};
  $scope.detalle={};
  $scope.distribuidor={};
  $scope.editDistribuidor={};
  $scope.selected={
      'orderBy':"",
      'categoria':"",
      'distribuidor':""
  };

  $scope.iniciarInventario = function(){
      let promiseExistenciasServidor = $scope.getExistenciasServidor();
      promiseExistenciasServidor.then(function(msg){
        $scope.downloadSalesInventory(true);
          $scope.ordenarInventario(false); //Llena array de productos que se muestran
          $scope.filtroInvChange(); //LLena los filtros de categoria y distribuidor
          $scope.getUnits(); //llena array de unidades de medida para productos nuevos granel
      },function(error){
        $scope.downloadSalesInventory(true);
          $scope.ordenarInventario(false); //Llena array de productos que se muestran
          $scope.filtroInvChange(); //LLena los filtros de categoria y distribuidor
          $scope.getUnits(); //llena array de unidades de medida para productos nuevos granel
      });
  };

  $scope.ordenarInventario=function(more=false){
      var offset= more===true ? " OFFSET "+$scope.productos.length:"";
      var arrayColumns=[" CASE WHEN isAgranel == 'true' THEN numProdExistencia/1000 ELSE numProdExistencia END as numProdExistencia, inv.*,  (precioVenta-precioCompra) AS ganancia , uni.unidadMedidaDescription "];
      if(!more)  $scope.productos=[];
      var condition = $scope.createCondition(String($rootScope.textSearchProduct).replace(" ", "%"),$scope.selected.categoria,$scope.selected.distribuidor,$scope.selected.orderBy);
      condition+=" LIMIT 20 "+offset;
      $scope.noMoreProducts=false;
      $scope.getCostoPiezas();

      var functionSuccess= function(tx, rs){
          if(rs.rows.length>0){
              for (var indexProduct = 0; indexProduct < rs.rows.length; indexProduct++) {
                  $scope.productos.push($scope.setObjectProductInventory(rs.rows.item(indexProduct)));
              }
              if(rs.rows.length<20)
                  $scope.noMoreProducts=true;
          } else {
              if($scope.productos.length > 0)
                  $scope.noMoreProducts=true;
          }
          if (!$scope.$$phase) $scope.$apply();
      };

      var functionError = function(tx, err) {
          alert("Ocurrio un error al obtener los productos "+err);
      };

      dbSql.selectRows("tb_inventario inv LEFT JOIN (SELECT id as idTemp, descripcion as unidadMedidaDescription FROM tb_unidad_medida) uni on inv.idUnidadDeMedida = uni.idTemp", arrayColumns, condition, [], functionSuccess, functionError);
  };

  $scope.getCostoPiezas=function(){
      var condition = $scope.createCondition(String($rootScope.textSearchProduct).replace(" ", "%"),$scope.selected.categoria,$scope.selected.distribuidor,null);
      var arrayColumns=[" precioCompra,numProdExistencia,isAgranel"];

      var fSuccess=function(tx,rx){
          var costo=0;
          var piezas=0;
          var numProdExistencia=0;
          for(var productIndex=0;productIndex<rx.rows.length;productIndex++){
              numProdExistencia=(rx.rows.item(productIndex).numProdExistencia && rx.rows.item(productIndex).numProdExistencia != "undefined")? parseInt(rx.rows.item(productIndex).numProdExistencia):0;
              numProdExistencia=(rx.rows.item(productIndex).isAgranel == "true")? numProdExistencia/1000:numProdExistencia;
              piezas+=numProdExistencia;
              costo+=(numProdExistencia*(rx.rows.item(productIndex).precioCompra? parseFloat(rx.rows.item(productIndex).precioCompra):0));
          }

          $scope.costo=costo;
          $scope.piezas=piezas;
          if (!$scope.$$phase) $scope.$apply();
      };

      var functionError = function(tx, err) {
          alert(err);
      };

      dbSql.selectRows("tb_inventario", arrayColumns, condition, [], fSuccess, functionError);
  };

  $scope.createCondition = function(busqueda,subcategoria,distribuidor,orderBy){
      var condition=" 1 "+$rootScope.skusQuickSale;
      if(!(busqueda===undefined|| busqueda ===null || busqueda===""))
          condition=' (upper(codigoBarras) LIKE upper("%'+busqueda+'%") OR upper(nombre) LIKE upper("%'+busqueda+'%") OR upper(descripcion) LIKE upper("%'+busqueda+'%")) '+$rootScope.skusQuickSale;
      if(subcategoria!=="")
          condition+=" AND idSubcategoria="+subcategoria;
      if(distribuidor!=="")
          condition+=" AND idDistribuidorExterno='"+distribuidor+"' ";
      if(orderBy !== null){
          condition+=" ORDER BY ";
          if(orderBy==="" || orderBy=="nombre")
              condition+=" nombre ASC , id ASC ";
          else
              condition+=orderBy+" DESC , id ASC ";
      }

      return condition;
  };

  $scope.setObjectProductInventory = function(item){
      var producto = {
           "quantity": item.quantity?item.quantity:1,
           "idUnidadDeMedida":item.idUnidadDeMedida?String(item.idUnidadDeMedida):"",
          "unidadMedidaDescription":item.unidadMedidaDescription?item.unidadMedidaDescription:"",
           "idSubcategoria":item.idSubcategoria?item.idSubcategoria:10000,
           "id": item.id,
           "idDistribuidorExterno":(item.idDistribuidorExterno===0 || item.idDistribuidorExterno=='undefined' || item.idDistribuidorExterno===null) ? "":item.idDistribuidorExterno,
           "precioVenta":  item.precioVenta? parseFloat(item.precioVenta):0,
           "precioCompra": item.precioCompra? parseFloat(item.precioCompra):0,
           "rotacion": item.rotacion,
           "nombre": item.nombre.length<=30? item.nombre:String(item.nombre).substring(0,30),
           "codigoBarras": item.codigoBarras,
           "numProdExistencia": item.numProdExistencia? ((item.isAgranel == "true") ? parseInt(item.numProdExistencia/1000):parseInt(item.numProdExistencia)):0,
           "favorito": (item.favorito=="true" || item.favorito===true)? true:false,
           "profit": parseFloat(parseFloat(item.precioVenta)-parseFloat(item.precioCompra))>=0 ? parseFloat(parseFloat(item.precioVenta)-parseFloat(item.precioCompra)):0,
           "isAgranel": (item.isAgranel == "true"),
           "forzarPrecio": (String(item.forzarPrecio) == "true"),
           "path": storeImages+item.pathSmallBitmap,
           "newProduct":item.newProduct?item.newProduct:false
      };

      return producto;
  };

  $scope.filtroInvChange = function(){
      var arrayColumns=["*"];
      $scope.selec_distribuidor=[];
      $scope.selec_distribuidores=[];
      $scope.selec_categoria=[];
      if (!$scope.$$phase) $scope.$apply();

      var getDistibuidoresSuccess = function(tx, rx){
          for(position = 0;position<rx.rows.length;position++){
              var selec_distribuidores ={
                  'id':rx.rows.item(position).id,
                  'nombre':rx.rows.item(position).nombre
              };
               var pos = $scope.selec_distribuidores.map(function(e) { return e.id; }).indexOf(selec_distribuidores.id);
               if(pos === -1)
                  $scope.selec_distribuidores.push(selec_distribuidores);
               else
                  $scope.selec_distribuidores[pos].nombre = selec_distribuidores.nombre;
          }
          if (!$scope.$$phase) $scope.$apply();
      };

      var getDistibuidoresFilterSuccess = function(tx, rx){
          for(position = 0;position<rx.rows.length;position++){
              var selec_distribuidor ={
                  'id':rx.rows.item(position).id,
                  'nombre':rx.rows.item(position).nombre
              };
              if(selec_distribuidor.nombre !== null){
                  var pos = $scope.selec_distribuidor.map(function(e) { return e.id; }).indexOf(selec_distribuidor.id);
                  if(pos === -1)
                      $scope.selec_distribuidor.push(selec_distribuidor);
                  else
                      $scope.selec_distribuidor[pos].nombre = selec_distribuidor.nombre;
              }
          }
          if (!$scope.$$phase) $scope.$apply();
      };

      var getCategoriasSuccess = function(tx, rx){
          for(position = 0;position<rx.rows.length;position++){
              var selec_categoria ={
                  'id':rx.rows.item(position).id,
                  'nombre':rx.rows.item(position).nombre
              };
              if(selec_categoria.nombre !== null)
                  $scope.selec_categoria.push(selec_categoria);
          }
          if (!$scope.$$phase) $scope.$apply();
      };

      dbSql.makeInDB("SELECT DISTINCT tb_distribuidores_externos.id, tb_distribuidores_externos.nombre FROM tb_inventario LEFT JOIN tb_distribuidores_externos ON idDistribuidorExterno=tb_distribuidores_externos.id ORDER BY tb_distribuidores_externos.nombre",[],getDistibuidoresFilterSuccess);
      dbSql.makeInDB("SELECT DISTINCT (id), nombre FROM tb_distribuidores_externos ORDER BY nombre",[],getDistibuidoresSuccess);
      dbSql.makeInDB("SELECT DISTINCT tb_subcategoria.* FROM tb_inventario LEFT JOIN tb_subcategoria ON idSubcategoria=tb_subcategoria.id ORDER BY tb_subcategoria.nombre",[],getCategoriasSuccess);
  };

  //GUARDAR DISTRIBUIDOR EDITADO
  $scope.save_distribuidor = function() {
      if($scope.editDistribuidor.nombre !== "" && $scope.editDistribuidor.nombre !== null){
          var existeDistribuidor = $scope.selec_distribuidores.map(function(distribuidor) { return distribuidor.nombre; }).indexOf($scope.editDistribuidor.nombre);
          if(existeDistribuidor !== -1){
              $scope.messageShow("El nombre del Distribuidor ya existe.");
          } else{
              var updateDistribuidorFB = function(){
                  firebase.database().ref("Tiendas/" + idTienda + "/proveedores/"+$scope.editDistribuidor.id+"/nombre").set($scope.editDistribuidor.nombre,function(error) {
                      if (error) {
                          console.log("Error al al actualizar cambio en Firebase de Distribuidor.");
                      } else {
                          var querySuccess = function (){
                              console.log("Se actualizo cambio en Firebase de Distribuidor.");
                          };
                          dbSql.makeInDB("UPDATE tb_distribuidores_externos SET enviado = 1 WHERE id='"+$scope.editDistribuidor.id+"';",[],querySuccess);
                      }
                  });
                  var filtroDistribuidorPosition = $scope.selec_distribuidor.indexOf($scope.selec_distribuidores[$scope.editDistribuidor.positionDistribuidor].nombre);
                  if(filtroDistribuidorPosition !== -1)
                      $scope.selec_distribuidor[filtroDistribuidorPosition].nombre = angular.copy($scope.editDistribuidor.nombre);
                  $scope.selec_distribuidores[$scope.editDistribuidor.positionDistribuidor].nombre = angular.copy($scope.editDistribuidor.nombre);
                  if (!$scope.$$phase) $scope.$apply();
                  $scope.closeModal('edit-distribuidor');
                  $scope.messageShow("Cambios guardados exitosamente.");
              };
              dbSql.makeInDB("UPDATE tb_distribuidores_externos SET nombre='"+$scope.editDistribuidor.nombre+"', enviado = 0 WHERE id='"+$scope.editDistribuidor.id+"';",[],updateDistribuidorFB);
          }

      } else {
          $scope.messageShow("El nombre del distribuidor no puede ir vacio.");
      }
  };

  $scope.Add_distributor= function(){
      if($scope.distribuidor.nombre!== "" && $scope.distribuidor.nombre !== null){
          var existeDistribuidor = $scope.selec_distribuidores.map(function(distribuidor) { return distribuidor.nombre; }).indexOf($scope.distribuidor.nombre);
          if(existeDistribuidor !== -1){
              $scope.messageShow("El nombre del Distribuidor ya existe.");
          }else{
              var insertDistribuidorFB = function (newKey){
                  firebase.database().ref("Tiendas/"+idTienda+"/proveedores/"+newKey).set({nombre:$scope.distribuidor.nombre},function(error) {
                      if (error) {
                          console.log("Error al subir Distribuidor a Firebase.");
                      } else {
                          var querySuccess = function (){
                              console.log("Se subio Distribuidor a Firebase.");
                          };
                          dbSql.makeInDB("UPDATE tb_distribuidores_externos SET enviado = 1 WHERE id='"+newKey+"';",[],querySuccess);
                      }
                  });
                  let selec_distribuidores ={
                      'id':newKey,
                      'nombre':$scope.distribuidor.nombre
                  };
                  $scope.selec_distribuidores.push(selec_distribuidores);
                  $scope.selec_distribuidor.push(selec_distribuidores);
                  $scope.distribuidor.nombre ="";                  
                  if (!$scope.$$phase) $scope.$apply();
                  $scope.prodNuevo.idDistribuidorExterno = newKey;
                  $scope.detalle.idDistribuidorExterno = newKey;
                  let waitingTime = 300;
                  setTimeout(function(){
                    $("#idDistribuidorExterno").val(newKey);
                    $("#edit_idDistribuidorExterno").val(newKey);                    
                    if (!$scope.$$phase) $scope.$apply();
                    $scope.closeModal('modal-distribuidor');
                    $scope.messageShow("Se agrego distribuidor.");
                  },waitingTime); 
              };
              var newKey = firebase.database().ref("Tiendas/"+idTienda).child('proveedores').push().key;
              dbSql.makeInDB("INSERT INTO tb_distribuidores_externos (id,nombre,enviado) values ('"+newKey+"','"+$scope.distribuidor.nombre+"',0);",[],insertDistribuidorFB(newKey));
          }
      } else{
          alert("Error no se puedo agregar un distribudor!");
      }
  };

  $scope.editar = function(index) {
      $scope.detalle = angular.copy($scope.productos[index]);
      $scope.disableName = ($scope.productos[index].nombre === $scope.productos[index].codigoBarras) ? true:false;
      $scope.detalleIndex=index;
      $scope.detalle.haveSRC = true;
      $scope.previewPhoto = "";
      $scope.savePhoto = false;
      if (!$scope.$$phase) $scope.$apply();
      $rootScope.blockBackkeyDown = true;
      factoryDownload.service4($scope.detalle.path.replace(storeImages, ""));
      $scope.openModal('modal-detalle');
  };

  $scope.cambiarExistencia=function(suma,valor){
      var nuevoValor=valor+suma;

      if(nuevoValor>=0){
          $scope.detalle.numProdExistencia=nuevoValor;
          $scope.prodNuevo.numProdExistencia=nuevoValor;
      }
  };

  $scope.edit_distribuidor = function() {
      var positionDistribuidor = $scope.selec_distribuidores.map(function(distribuidor) { return distribuidor.id; }).indexOf($scope.detalle.idDistribuidorExterno);
      $scope.editDistribuidor = angular.copy($scope.selec_distribuidores[positionDistribuidor]);
      $scope.editDistribuidor.positionDistribuidor = positionDistribuidor;
      $scope.openModal('edit-distribuidor');
  };

  $scope.closeModal = function (modalId){
      $("#"+modalId).modal('hide');
  };

  $scope.openModal = function (modalId){
      $("#"+modalId).modal('show');
  };

  $scope.imprimirProducto = function(sku,nombre){
      //Valida si se debe imprimir con bluetooth o TPV Naranja
      if($rootScope.isTPV){
          var arrImprimir = [];

          arrImprimir.push("Align_Center");
          arrImprimir.push(nombre);
          arrImprimir.push("\n"+sku);
          arrImprimir.push("Bar_Code:"+sku);

          //PluginPuertosTPV.imprimir(arrImprimir);
      }else if(printer.available){//IMPLEMENTACION BLUETOOTH
          $printService.imprimirProducto(sku).then(
            function () {
              console.log("Impreso");
            }
          ).catch(function (error) {
              console.error("No fue posible conectar la impresora: " + error);
          });
      }
      else if($rootScope.isTPVSmartPOS){//IMPLEMENTACION BLUETOOTH
          $rootScope.modal_printingTPV();
          $printService.imprimirProductoSmartPOS(sku).then(
            function () {
              console.log("Impreso");
              $rootScope.closeModal_printingTPV();
            }
          ).catch(function (error) {
              console.error("No fue posible conectar la impresora: " + error);
              $rootScope.closeModal_printingTPV(error);
          });
      }
  };

  $scope.eliminarProducto = function() {
      var index=$scope.detalleIndex;
      var producto=$scope.productos[index];
      $scope.sincProductById(producto.id,false,true,0);
      var functionSuccess= function(tx, rs) {
          if(rs.rowsAffected > 0){
              $rootScope.blockBackkeyDown = false;
              $scope.closeModal('modal-detalle');
              $scope.closeModal('modal-eliminarConfirm');
              $scope.messageShow("¡Borrado satisfactoriamente!");
              $scope.ordenarInventario(false);
          } else{
              showMessage("Error al eliminar el producto.");
          }
      };
      dbSql.deleteRow("tb_inventario"," codigoBarras=? ",[producto.codigoBarras],functionSuccess);
  };

  $scope.sincProductById = function(id,isEnInventario=true,isSendSyncServer = false,piezasModificadas=0){
    var functionSuccess = function(tx, rs) {
      if(rs.rows.length>0){
        $scope.sendTPVInventory(rs.rows.item(0),isEnInventario,isSendSyncServer,piezasModificadas);
      } else{
        showMessage("No se pudo sincronizar el producto.");
      }
    };

     dbSql.makeInDB("SELECT * FROM tb_inventario WHERE id=? ",[id],functionSuccess);
  };

  $scope.sendEdit = function(id,data){
      var functionSuccess = function(tx, rs) {
          if(rs.rows.length>0){
              $scope.sendEditProduct(rs.rows.item(0),data);
          } else{
              showMessage("No se pudo sincronizar el producto.");
          }
      };

      dbSql.makeInDB("SELECT * FROM tb_inventario WHERE id=? ",[id],functionSuccess);
  };

  $scope.changeFavorite = function(favorite,index){
      var product =$scope.productos[index];
      var arrayCondition=["id = ?"];
      var arrayDataCondition = [product.id];
      var datasTest={
          favorito:favorite
      };

      var functionFavoriteSuccess = function(tx,rs){
          if(rs.rowsAffected > 0){
              if(favorite)
                  showMessage("¡Agregado a favoritos!");
              else
                  showMessage("¡Retirado de favoritos!");

              $scope.productos[index].favorito = favorite;
              if (!$scope.$$phase) $scope.$apply();
              $scope.sincProductById(product.id,true,true,0);
          } else{
              showMessage("Error al marcar como favorito.");
          }
      };
      dbSql.updateRows("tb_inventario",datasTest,arrayCondition,arrayDataCondition,functionFavoriteSuccess);
  };

  $scope.actualizarDetalle = function(){
      var condition = " WHERE id='"+$scope.detalle.id+"'";
      var data={
          nombre:$scope.detalle.nombre !== null ? $scope.detalle.nombre:"",
          precioCompra:$scope.detalle.precioCompra>0 ? $scope.detalle.precioCompra:0,
          precioVenta:$scope.detalle.precioVenta>0 ? $scope.detalle.precioVenta:0,
          numProdExistencia: ($scope.detalle.isAgranel ? $scope.detalle.numProdExistencia*1000:$scope.detalle.numProdExistencia),
          idDistribuidorExterno:$scope.detalle.idDistribuidorExterno,
          pathSmallBitmap:($scope.savePhoto ? "fotosInventario/"+$scope.detalle.path+".png":$scope.detalle.path),
      };
      var updateQuery = "UPDATE tb_inventario SET nombre ='"+data.nombre+"' , precioVenta = "+data.precioVenta+",precioCompra = "+data.precioCompra+",numProdExistencia = "+data.numProdExistencia+", idDistribuidorExterno = '"+data.idDistribuidorExterno+"'";
      if($scope.validateProduct(data,false)){
          $scope.openModal('modalLoadingInventario');

          //VALIDACION PARA IDENTIFICAR SI HUBO CAMBIO DE EXISTENCIA DE INVENTARIO
          let isSendSyncServer = false;
          if($scope.productos[$scope.detalleIndex].numProdExistencia != $scope.detalle.numProdExistencia ||
              $scope.productos[$scope.detalleIndex].precioCompra != $scope.detalle.precioCompra ||
              $scope.productos[$scope.detalleIndex].precioVenta != $scope.detalle.precioVenta){
              console.log("Se modifica informacion a sincronizar con el servidor.");
              $scope.detalle.numProdExistencia = ($scope.detalle.isAgranel ? $scope.detalle.numProdExistencia*1000:$scope.detalle.numProdExistencia) -
                                                  ($scope.detalle.isAgranel ? $scope.productos[$scope.detalleIndex].numProdExistencia*1000:$scope.productos[$scope.detalleIndex].numProdExistencia);
              console.log("Existencia queda en " +$scope.detalle.numProdExistencia+ ".");
              isSendSyncServer = true;
          }

          var fSuccess=function(tx, rs){
              if(rs.rowsAffected>0){
                  $scope.closeModal('modalLoadingInventario');
                  $scope.ordenarInventario(false);
                  $rootScope.blockBackkeyDown = false;
                  $scope.closeModal('modal-detalle');
                  $scope.messageShow("Cambios guardados exitosamente.");
                  $scope.sincProductById($scope.detalle.id,true,isSendSyncServer,$scope.detalle.numProdExistencia);
                  $scope.sendEdit($scope.detalle.id,data);
              }
          };

          if($scope.savePhoto){
              var pathImg = $scope.detalle.path;
              $s3Service.uploadBase64($scope.previewPhoto,'image/png','fotosInventario',function(pathS3){
                  factoryDownload.service4("fotosInventario/"+pathImg+".png");
                  var updateQueryPhoto = updateQuery+",pathSmallBitmap='fotosInventario/"+pathImg+".png'"+condition;
                  dbSql.makeInDB(updateQueryPhoto,null,fSuccess);
              },function(error){
                  dbSql.makeInDB(updateQuery+condition,null,fSuccess);
                  alert("Error al guardar imagen. ",error);
              },2,pathImg+".png");
          } else{
              dbSql.makeInDB(updateQuery+condition,null,fSuccess);
          }
      }
  };

  $scope.validateProduct= function(data,isNew){
    var msg = "";
    if(data.nombre.length < 3)
      msg=" <strong>¡Ups!</strong> El nombre del producto es obligatorio y debe tener al menos 3 caracteres.";
    else if(data.nombre.length > 50)
      msg=" <strong>¡Ups!</strong> El nombre del producto debe tener como máximo 50 caracteres.";
    else if(data.nombre.endsWith('/'))
      msg=" <strong>¡Ups!</strong> El nombre del producto no debe tenerminar con diagonal.";
    else if(data.nombre.includes('\\') || data.nombre.includes('\'') || data.nombre.includes('"') || data.nombre.includes('|'))
      msg=" <strong>¡Ups!</strong> El nombre del producto no debe contener caracteres especiales: \\,\',\" o |.";
    else if(data.precioCompra<=0)
      msg=" <strong>¡Ups!</strong> El precio compra del producto es invalido";
    else if(data.precioVenta<=0)
      msg=" <strong>¡Ups!</strong> El precio venta del producto es invalido";
    else if(data.precioCompra >= data.precioVenta)
      msg=" <strong>¡Ups!</strong> El precio compra no puede ser menor ó igual que el precio venta";
    else if(data.numProdExistencia===null || data.numProdExistencia<=0)
      msg=" <strong>¡Ups!</strong> La existencia del producto es invalido";
    else if(data.idDistribuidorExterno==="")
      msg=" <strong>¡Ups!</strong> El distribudor del producto es invalido";
    else if(isNew){
      if(data.SKU.length === 0)
         msg=" <strong>¡Ups!</strong> El código de barras es obligatorio.";
      else if(data.isAgranel == 'true' && data.unidadMedida.length === 0)
         msg=" <strong>¡Ups!</strong> La Unidad de Medida del producto es invalido";
    }

    if(msg !== ""){
      $scope.messageShow(msg);
      return false;
    }else{
      return true;
    }
  };

  $scope.getUnits=function(){
      var condition="unb = 1";

      var functionSuccess= function(tx, rs) {
          for (var unitIndex = 0; unitIndex < rs.rows.length; unitIndex++) {
             $scope.units.push(rs.rows.item(unitIndex));
            }
          if (!$scope.$$phase) $scope.$apply();
       };

      dbSql.selectRows("tb_unidad_medida", ["*"], condition, [], functionSuccess);
   };

   $scope.setNewProduct = function(producto={}){
     $scope.prodNuevo = {
       'nombre':producto.nombre ? producto.nombre:"",
       'precioCompra':producto.precioCompra ? producto.precioCompra:0,
       'precioVenta':producto.precioVenta ? producto.precioVenta:0,
       'unidadMedida':producto.idUnidadDeMedida?String(producto.idUnidadDeMedida):"",
       'categoria':producto.idSubcategoria?String(producto.idSubcategoria):"10000",
       'codigo':producto.codigoBarras? true:false,
       'SKU':producto.codigoBarras?producto.codigoBarras:"",
       'numProdExistencia':1,
       'isAgranel':producto.isAgranel===1?'true':'false',
       'forzarPrecio':producto.forzarPrecio===1?true:false,
       'blockName':producto.nombre ? true:false,
       'blockSKUgenerator':producto.codigoBarras?true:false,
       'blockGranel':(producto.isAgranel===1 || producto.isAgranel===0)?true:false,
       'idDistribuidorExterno':""
     };
     if (!$scope.$$phase) $scope.$apply();
   };

  $scope.botonMas = function() {
      $scope.savePhoto = false;
      $scope.previewPhoto="";
      $rootScope.blockBackkeyDown = true;
      $scope.setNewProduct();
      $scope.openModal('modal-nuevo-producto');
  };

  $scope.generateCode= function(){
    if($scope.prodNuevo.codigo){
        var code =Math.floor((Math.random() * 10000000) + 1);
        var code_barre = "0000" +(code);

        var functionSuccess = function(tx,rs){
          if(rs.rowsAffected !== 0){
             $scope.generateCode();
           } else {
             $scope.prodNuevo.SKU=code_barre;
             if (!$scope.$$phase) $scope.$apply();
           }
        };
        dbSql.makeInDB("SELECT * FROM tb_inventario WHERE codigoBarras="+code_barre,[],functionSuccess);

    } else {
      $scope.prodNuevo.SKU="";
      if (!$scope.$$phase) $scope.$apply();
    }
  };

  $rootScope.scanCode = function() {
    cordova.plugins.diagnostic.requestCameraAuthorization(function(status){
    
      var paramScanCode = {};
            paramScanCode.continuousMode = false;
            paramScanCode.isActiveScandit = ($scope.configuracionesGlobales && $scope.configuracionesGlobales.scandit)? true : false;
        $scanCB.scanCode(function(resp){
            $scope.processCode(resp);
        },function(){
            $scope.messageShow("<strong>¡Ups!</strong> No fue posible leer el código de barras.");  
        }, paramScanCode);

    }, function(){
        $scope.messageShow("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > AppD00 > Permisos.");
    });
  };

  $scope.processCode=function(data){
      if(!$.isNumeric(data)){//Código de barras no númerico.
        var fromModal=$('#modal-nuevo-producto').hasClass('in');
        if(fromModal){
            $rootScope.blockBackkeyDown = false;
            $scope.closeModal('modal-nuevo-producto');
            $scope.messageShow("<strong>¡Ups!</strong> Formato de código de barras incorrecto.");
        }else{
            $scope.messageShow("<strong>¡Ups!</strong> Formato de código de barras incorrecto.");
        }
      }else{
          var fromModal=$('#modal-nuevo-producto').hasClass('in');
          if(!fromModal){
            $rootScope.textSearchProduct=String(data);
            $rootScope.searchProduct();
          } else {
              var functionSuccess = function(tx, rs) {
                if(rs.rows.length>0){
                  $rootScope.blockBackkeyDown = false;
                  $scope.closeModal('modal-nuevo-producto');
                  $scope.messageShow("<strong>¡Ups!</strong> El producto ya existe en tu inventario.");
                } else{
                  var fSuccess = function(tx, rs) {
                    if(rs.rows.length>0){
                       $scope.setNewProduct(rs.rows.item(0));
                    } else{
                      if($rootScope.networkStatusConnection)
                        $scope.searchProductWithService(data,$scope.setNewProduct);
                      else
                        $scope.messageShow("No se encontró el producto.");
                        var objProduct = {
                          'codigoBarras':data
                        };

                        $scope.setNewProduct(objProduct);
                    }
                  };
                   dbSql.makeInDB("SELECT * FROM tb_productos WHERE codigoBarras=? ",[String(data)],fSuccess);
                }
              };
               dbSql.makeInDB("SELECT * FROM tb_inventario WHERE codigoBarras=? ",[String(data)],functionSuccess);
          }
      }
  };

 $scope.searchProductWithService = function(sku, functionSuccess){
   $scope.messageShow(" <strong>¡Buscando..!</strong> Se esta buscando producto en el servidor VM.");

  var failFunction = function(){
    $scope.messageShow("No se encontró el producto en el servidor.");
    var objProduct = {
      'codigoBarras':sku
    };

    functionSuccess(objProduct);
  };

  var functionParam = function(param){
     var xml = "<?xml version='1.0' encoding='UTF-8' ?>"+
               "<buscaProducto type=\"VPP\" idTransSwitch=\""+generateIdTransaction(infoService.idUsuarioOrigen)+"\" idUsuarioOrigen=\""+infoService.idUsuarioOrigen+"\" aliasUsuarioOrigen=\""+infoService.alias+"\" idTipoPago=\"5\"  idTiendaVM=\""+idTienda+"\" >"+
               "<upc>"+sku+"</upc>"+
               "<nombre></nombre>"+
               "</buscaProducto>";

     var cont = {
       "tienda":parseInt(infoService.idTienda),
       "msg":xml
     };

     var infoObject = {
      "param":param,
      checksum:getChecksum(),
      failFunction:failFunction
    };

    var fSuccess = function(contEncripter, info){
      var request = {"request":
                 {
                   "param" : info.param,
                   "cont" : contEncripter,
                   "checksum": info.checksum,
                   "@xmlns":"http://xml.netbeans.org/schema/entryAppD00TranslSchema"
                 }
              };

      var successTransaction = function(respService){
            var x2js = new X2JS();
            var objService = JSON.parse(x2js.xml_str2json(respService).response);
            if((objService.response.error && objService.response.error != "false") || objService === null){
                info.failFunction();
            }else{

              var fSuccessD = function(respMsgDese, infoD){
                var registroResp = x2js.xml_str2json(respMsgDese).productos;
                if(registroResp.__text != "BAD"){
                  var arrayRows = null;
                  if(Array.isArray(registroResp.P))
                     arrayRows = registroResp.P;
                  else
                     arrayRows = new Array(registroResp.P);
                     arrayData = arrayRows[i].split("|");

                    var objProduct = {
                      'nombre':arrayData[3],
                      'codigoBarras':arrayData[2],
                      'categoria':54
                    };

                    functionSuccess(objProduct);

                }else{
                  failFunction();
                }
              };

              desencriptarThread(objService.response.msg,fSuccessD,info.failFunction, null, objService.response.checksum, infoService.key);
            }
      };

      servicioPOST("transaccion","request="+JSON.stringify(request),successTransaction,info.failFunction,"Buscando producto en el servidor desde inventario");
    };

     encriptarThread(JSON.stringify(cont),fSuccess, failFunction, infoObject, checksum, infoService.key);
   };

   getNewParamServiceThread(failFunction, functionParam);
 };

$rootScope.searchProduct = function() {
  $rootScope.countCaracterSearch++;
  setTimeout(function(){
      $rootScope.countCaracterSearch--;
      if($rootScope.countCaracterSearch<1){
      if(String($rootScope.textSearchProduct)!=="" && String($rootScope.textSearchProduct).length>2){
        $scope.ordenarInventario(false);
      }/*else{
        $rootScope.textSearchProduct="";
        $scope.ordenarInventario(false);
      }*/
    }
  }, 1500);
};

$scope.saveNewProduct = function() {
    var saveInDB= function(){
      var productoNuevo = {
          "id": (($scope.prodNuevo.id) ? ($scope.prodNuevo.id)+"":parseInt($scope.prodNuevo.SKU)+""),
          "nombre": $scope.prodNuevo.nombre,
          "descripcion": $scope.prodNuevo.nombre,
          "idUnidadDeMedida" : (($scope.prodNuevo.isAgranel == 'true') ? parseInt($scope.prodNuevo.unidadMedida) : 0),
          "cantidad" : 0,
          "idSubcategoria": parseInt($scope.prodNuevo.categoria),
          "idFabricante": "77",
          "pathSmallBitmap" : ($scope.savePhoto ? "fotosInventario/"+idTienda+"_"+$scope.prodNuevo.SKU+".png":"productos/"+$scope.prodNuevo.SKU+".png"),
          "codigoBarras": $scope.prodNuevo.SKU,
          "precioCompra": parseFloat($scope.prodNuevo.precioCompra),
          "precioVenta": parseFloat($scope.prodNuevo.precioVenta),
          "isMultiprod": false,
          "isAgranel": String($scope.prodNuevo.isAgranel),
          "forzarPrecio": (($scope.prodNuevo.forzarPrecio)? $scope.prodNuevo.forzarPrecio : false),
          "idDistribuidorExterno":(($scope.prodNuevo.idDistribuidorExterno !== "" ) ? $scope.prodNuevo.idDistribuidorExterno : 0),
          "idDistribuidorVM":"",
          "existenciaMinima":0,
          "existenciaOptima":0,
          "numProdExistencia": (($scope.prodNuevo.isAgranel == 'true') ? (parseFloat($scope.prodNuevo.numProdExistencia)*1000) : parseFloat($scope.prodNuevo.numProdExistencia)),
          "rotacion": 0,
          "favorito": false
        };
        factoryDownload.service4(productoNuevo.pathSmallBitmap);

        var functionSuccess = function(rs,rt){
          $scope.closeModal('modalLoadingInventario');
          $rootScope.blockBackkeyDown = false;
          $scope.closeModal('modal-nuevo-producto');
          $scope.ordenarInventario(false);
          $scope.sendTPVInventory(productoNuevo,true,true,productoNuevo.numProdExistencia);
          if (!$scope.$$phase) $scope.$apply();
        };

      dbSql.insertRow("tb_inventario",productoNuevo, functionSuccess);
    };

    if($scope.savePhoto){
       var pathImg = idTienda+"_"+$scope.prodNuevo.SKU+".png";
       $s3Service.uploadBase64($scope.previewPhoto,'image/png','fotosInventario',function(pathS3){
          saveInDB();
       },function(){
         saveInDB();
          $scope.messageShow("No se pudo guardar la foto en el servidor.");
       },2,pathImg);
     } else {
        saveInDB();
    }
};

  $scope.altaProducto = function (producto){
    if ($scope.validateProduct($scope.prodNuevo,true)) {
      $scope.openModal('modalLoadingInventario');
    var producto =angular.copy($scope.prodNuevo);
    var cont = {
      "id": 0,
      "nombre": producto.nombre,
      "descripcion": producto.nombre,
      "idSub": producto.categoria,
      "um": (producto.isAgranel === "false") ? 3 : producto.unidadMedida,
      "upc": producto.SKU,
      "cantidad": 1,
      "granel": (producto.isAgranel == "true") ? 1 : 0,
      "ums": (producto.isAgranel == "false") ? 0 : []
    };
    var Transaction = {
      "userMovil": parseInt(infoService.idTienda),
      "idDisp": infoService.macAddress,
      "idUsuarioOrigen": parseInt(infoService.idUsuarioOrigen),
      "cont": JSON.stringify(cont),
      "type": "ADP",
      "cifrado": true
    };
    var transactionEncripterResp = Transaction;

    var failFunction = function(){
      $scope.messageShow("No se pudo guardar en el servidor, no se podra sincronizar en estos momentos.");
      var date = new Date();
      var fecha = date.getFullYear() + "-" + twoDigitNumber(date.getMonth() + 1) + "-" + twoDigitNumber(date.getDate()) + " " + twoDigitNumber(date.getHours()) + ":" + twoDigitNumber(date.getMinutes()) + ":" + twoDigitNumber(date.getSeconds()) + "." + date.getMilliseconds();
      var objSinc = {
        type: "inventarioGranel",
        timestamp: fecha,
        object: JSON.stringify(transactionEncripterResp)
      };

      var functionSuccess = function() {
        $rootScope.Array_syncGranel.push(JSON.parse(transactionEncripterResp.cont).upc);
      };

      dbSql.insertRow("Synchronization", objSinc, functionSuccess);
      $scope.saveNewProduct();
    };

    if ($rootScope.networkStatusConnection) {
      var fSuccess = function(TransactionEncripter) {
        var requestAP = {
          "request": {
            "transaccion": TransactionEncripter,
            "@xmlns": "http://xml.netbeans.org/schema/entradaProductosSchema"
          }
        };

        var sucesstransactionAP = function(objService) {
           if (objService.response.error && objService.response.error != "false") {
             failFunction();
           } else {
             var fSuccessDAP = function(respMsgDese) {
                    var registroResp = JSON.parse(respMsgDese);
                    if (registroResp) {
                      var objectNewFirebaseInventory = {
                        'movilId':parseInt(infoService.idUsuarioOrigen, 10),
                        'codigoBarras':producto.SKU,
                        'prodId':registroResp.id,
                        'cantidad':producto.numProdExistencia,
                        'precioCompra':producto.precioCompra,
                        'precioVenta':producto.precioVenta,
                        'nombre':producto.nombre,
                        'tipo':1,
                        'timeStamp':firebase.database.ServerValue.TIMESTAMP,
                        'procesado':false,
                        'distribudor':producto.idDistribuidorExterno,
                        'favorito':0,
                        'fabId':77,
                        'subCatId':producto.categoria,
                        'productoGranel':(producto.isAgranel == 'true'),
                        'descripcion':producto.nombre,
                        'unidadMedidaId': parseInt($scope.prodNuevo.unidadMedida, 10)
                      };

                      $scope.prodNuevo.id = registroResp.id;
                      if (!$scope.$$phase) $scope.$apply();
                      $scope.saveNewProduct();
                      $scope.writeMovFB(objectNewFirebaseInventory);
                    } else {
                      $scope.messageShow("No fue aprobada la transacción");
                    }
                  };
                  desencriptarThread(objService.response.msg, fSuccessDAP, failFunction, null, "", keytransaction);
                }
         };

         servicioGeneralEntryPoint(urlAltaProductos, JSON.stringify(requestAP), sucesstransactionAP, failFunction);
       };

       encriptarThread(JSON.stringify(Transaction), fSuccess, failFunction, null, "", keytransaction);
    } else if(infoService.error){
      $scope.messageShow("Error al guardar el producto, no se va a poder sincronizar.");
    } else {
       failFunction();
    }
   }
  };

  $scope.writeMovFB= function(object){
    var timeInMillis = new Date().getTime();
    var writeOnlineFB = function (){
        var functionSuccess = function(tx, rs){
          var jsonObjects = [];
          var sendRegisterFB = function(jsonObj){
            jsonObj.forEach(function(element,index){
              firebase.database().ref("movimientosInventario/"+infoService.idTienda+"/"+newKey).set(element.mov,function(error) {
               if (error) {
                 console.log("Error al subir movimiento a Firebase."+error);
               } else {
                var querySuccess = function (){
                   console.log("Se subio movimiento a Firebase.");
                };
                dbSql.makeInDB("DELETE FROM tb_movimientos_inventario_offline WHERE idMovimiento="+element.id+";",[],querySuccess);
               }
              });
          });
        };
          for (var i = 0; i < rs.rows.length; i++) {
             var movimiento = {
               'mov': JSON.parse(rs.rows[i].objeto.replace('"{"','{"').replace('"}"','"}')),
               'id': rs.rows[i].idMovimiento
             };
           jsonObjects.push(movimiento);
           if (i+1 == rs.rows.length)
             sendRegisterFB(jsonObjects);
         }
      }
      dbSql.makeInDB("select * from  tb_movimientos_inventario_offline ",[],functionSuccess,function(){$scope.writeFBInventory(object);});
    };
           var newKey = firebase.database().ref("Tiendas/"+idTienda).child('proveedores').push().key;
           dbSql.makeInDB("INSERT INTO tb_movimientos_inventario_offline VALUES ('"+timeInMillis+"','"+JSON.stringify(object)+"') ",[],writeOnlineFB,null);
   };


   $rootScope.buscarProductoEscaneado = function(codigoDeBarras){
       $scope.processCode(codigoDeBarras);
   };

   $scope.abrirCamara = function(){
     if($rootScope.isTPV){
      showMessage("Esta funcionalidad solo esta disponible en dispositivos móviles.");
     } else{
       cordova.plugins.diagnostic.requestCameraAuthorization(function(status){
         var options = {
          quality: 100,
          destinationType: Camera.DestinationType.FILE_URI,
          sourceType: Camera.PictureSourceType.CAMERA,
          mediaType: Camera.MediaType.CAMERA,
          encodingType: Camera.EncodingType.JPEG,
          // targetWidth: 1080,
          // targetHeight: 1920,
          saveToPhotoAlbum: false,
          correctOrientation: true
         };

         function onFail() {
           showMessage("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > AppD00 > Permisos.");
         }

         function onSuccess(imageData) {
           plugins.crop(function success (data) {
             $s3Service.url2Base64(data,$scope.cargarFotoPerfil);
           },onFail, imageData, {quality:100,keepingAspectRatio:true,correctOrientation: true});
         }

         navigator.camera.getPicture(onSuccess, onFail, options);
       }, function(){
           $scope.messageShow("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > AppD00 > Permisos.");
       });
     }
    };

    $scope.cargarFotoPerfil = function(file){
      $scope.detalle.path=($scope.detalle ? idTienda+"_"+$scope.detalle.codigoBarras:null);
      $scope.previewPhoto=file;
      $scope.savePhoto = true;
      if (!$scope.$$phase) $scope.$apply();
   };

   $scope.sendTPVInventory = function(objProduct,enInventario=true,isSendSyncServer = false,piezasModificadas){
     var lastIndex=objProduct.pathSmallBitmap.lastIndexOf("/productos");
     var objProd={
       'Id':objProduct.id,//"0006698491924"
       'Nombre':objProduct.nombre,//"JHFJHJGF",
       'Descripcion':objProduct.descripcion,//"JHFJHJGF",
       'IdUnidadDeMedida':objProduct.idUnidadDeMedida,//"14",
       'Cantidad':objProduct.cantidad,//"1",
       'IdSubcategoria':objProduct.idSubcategoria,//"82",
       'IdFabricante':objProduct.idFabricante,//"77",
       'ImagePath':objProduct.pathSmallBitmap.substring(lastIndex+1),//"generico_01",
       'CodigoDeBarras':objProduct.codigoBarras,//"0006698491924",
       'PrecioCompra':objProduct.precioCompra,//"15.0",
       'PrecioVenta':objProduct.precioVenta,//"16.0",
       'isAgranel':objProduct.isAgranel,//"false",
       'IdDistribuidorExterno':objProduct.idDistribuidorExterno,//"1459202859365-1",
       'IdDistribuidorVM':objProduct.idDistribuidorVM,//"0",
       'ExistenciaMinima':objProduct.existenciaMinima,// "5",
       'ExistenciaOptima':objProduct.existenciaOptima,// "5",
       'NumProdExistencia':objProduct.numProdExistencia,// "5"
       'Rotacion':objProduct.rotacion,//"0.0",
       'isFavorito':objProduct.favorito,//"false"
       'NumPiezasPaquete':1,
       'PrecioSugerido':0,
       'PrecioVentaMercado':0,
       'isEnInventario': (enInventario=="undefined"||enInventario===undefined|| enInventario===null?true:enInventario),//"true"
       'isEnInventarioMayorista':false,
    };
    var date=new Date();
    var fecha = date.getFullYear()+"-"+twoDigitNumber(date.getMonth()+1)+"-"+twoDigitNumber(date.getDate())+" "+twoDigitNumber(date.getHours())+":"+twoDigitNumber(date.getMinutes())+":"+twoDigitNumber(date.getSeconds())+"."+date.getMilliseconds();
    var inventory ={
      'type':'producto',
      'timeStamp':fecha,
      'object':objProd
    };
    var objSinc = {
      type:"inventario",
      timestamp: fecha,
      object: JSON.stringify(inventory)
    };

    dbSql.insertRow("Synchronization", objSinc, function(){
        //SE AGREGA REGISTRO PARA CONTROLAR SINCRONIZACION DESDE EL SERVIDOR
        if(isSendSyncServer){
            var inventory ={};
            inventory.type="existencia";
            inventory.timeStamp=fecha;
            inventory.object=objProd;
            inventory.object.NumProdExistencia = piezasModificadas;

            var objSincronizarExistencia = {
                type:"inventario",
                timestamp: fecha,
                object: JSON.stringify(inventory)
            };
            dbSql.insertRow("Synchronization", objSincronizarExistencia, function () {
                console.log("Inventario listo para la sincronización");
                $scope.sendInventory();
            });
        }else{
            console.log("Inventario listo para la sincronización");
            $scope.sendInventory();
        }
    });
    factoryDownload.service5();
  };

  $scope.imgError = function(){
    $scope.detalle.previewPhoto = "";
    $scope.detalle.haveSRC = false;
    if (!$scope.$$phase) $scope.$apply();
  };

  $scope.sendEditProduct = function(objectAntes,objectDespues){

    var diferencia = objectDespues.numProdExistencia - objectAntes.numProdExistencia;

    var objectFirebaseInventory  = {
      'movilId':parseInt(infoService.idUsuarioOrigen,10),
      'codigoBarras':objectAntes.codigoBarras,
      'prodId':parseInt(objectAntes.id,10),
      'cantidad':objectAntes.isAgranel =="true" ? diferencia/1000:diferencia,
      'precioCompra':objectDespues.precioCompra,
      'precioVenta':objectDespues.precioVenta,
      'nombre':objectDespues.nombre,
      'tipo':4,
      'timeStamp': firebase.database.ServerValue.TIMESTAMP,
      'favorito': objectAntes.favorito == "true" ? 1:0,
      'procesado':false
    };

      $scope.writeMovFB(objectFirebaseInventory);
  };

  /*
  * INICIO DESCARGA EXISTENCIAS SERVIDOR
  */
 $scope.getExistenciasServidor = function(maxTime = 10000){
    var deferred = $q.defer();
    $( ".download_text" ).html( "Actualizando Inventario" );
    $('#modalLoading').modal('show');
    console.log("getExistenciasServidor");

    var failFunction = function(error) {
        console.log('Ocurrio un error al descargar existencias: ' + error);    
        //console.log("Se va a cerrar la capa gris por 6535");
        $('#modalLoading').modal('hide');  
        deferred.reject('Ocurrio un error al descargar existencias: ' + error);                         
    }

    if(!$rootScope.networkStatusConnection){
        failFunction("Sin conexión a internet.");
    }else{
        let timeWS = 0;        

        var fSuccess = function(transaccionEncripter){

            var successTransaction = function(objService){

                console.log('Se obtiene respuesta del servicio en: '+ (new Date().getTime() - timeWS));

                var transactionSuccess = function(response){                    
                    console.log("Respuesta descarga existencias servidor: ",response);
                    let catalogos = JSON.parse(response).catalogos;

                    if(catalogos.existencias && catalogos.version){
                        let timeprocess = new Date().getTime();
                        console.log('Inicia actualización de inventario');
                        $.each(catalogos.existencias,function(index,value){
                            // update
                            updateValue = {
                                numProdExistencia: value.existencia,
                                productoEnCero: (value.existencia == 0 ? true : null)
                            };

                            var arrayCondition = ["id = ?"];
                            var arrayDataCondition = [String(value.prodId)];

                            dbSql.updateRows("tb_inventario", updateValue, arrayCondition, arrayDataCondition, function() {
                                //console.log('Inventario actualizado');
                                if(index == (catalogos.existencias.length - 1)){
                                    dbSql.makeInDB("update VersionInformation set versionExistenciasServidor = '"+catalogos.version+"';",null,null);
                                    $('#modalLoading').modal('hide');
                                    console.log('Termina actualización de inventario en: '+ (new Date().getTime() - timeprocess));
                                    deferred.resolve("Cambios aplicados");   
                                }                                
                            });
                        });                            
                    }else{
                        $('#modalLoading').modal('hide');
                        deferred.resolve("Sin cambios por aplicar");                        
                    }                                    
                };
              
                if(objService.error && objService.error != "false"){
                    if(objService.idError == 0){
                        failFunction(objService.msg);
                    }else{
                        failFunction("¡Error "+objService.idError+"! "+objService.msg);
                    }
                } else {
                    desencriptarThread(objService.msg,transactionSuccess, failFunction, null, null, keytransaction);
                }
            }

            var request = {
                "transaccion" : transaccionEncripter
            };
            //console.log("Descarga existencia servidor",JSON.stringify(request));
            timeWS = new Date().getTime();
              
            let timer = setTimeout(function() {
                timer = null;
                failFunction("Sin respuesta en el tiempo esperado.");
            }, maxTime);

            servicioPOSTGetExistenciasServer(
                JSON.stringify(request), 
                function(res) {
                    if (timer) {
                        clearTimeout(timer);
                        successTransaction(res);
                    }
                },
                function(error) {
                    if (timer) {
                        clearTimeout(timer);
                        failFunction(error);
                    }
                },
                'Descarga existencia servidor'
            );
        };

        var successVersion = function(tx, rs){
            let version = 0;
            if(rs.rows.length > 0 && rs.rows.item(0).versionExistenciasServidor){
                version = rs.rows.item(0).versionExistenciasServidor;
            }
            var transaccion = {
                "userMovil" : parseInt(idTienda),
                "idDisp" : String(infoService.macAddress),
                "idUsuarioOrigen":parseInt(infoService.idUsuarioOrigen),
                "cont":parseFloat(version),
                "type" : "EVM",
                "cifrado": true
            };
            console.log("getExistenciasServidor",JSON.stringify(transaccion));
            encriptarThread(JSON.stringify(transaccion),fSuccess, failFunction,null,null,keytransaction);
        };
        dbSql.makeInDB('select versionExistenciasServidor from VersionInformation;',null,successVersion);      
    }        
    return deferred.promise;  
  }
  /*
  * FIN DESCARGA EXISTENCIAS SERVIDOR
  */

  $scope.iniciarInventario();
}]);
