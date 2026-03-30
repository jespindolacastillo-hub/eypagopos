app.controller('folletosController', function($scope, $location, $rootScope){
	$rootScope.direccion = $location.path();
	
	document.addEventListener("deviceready", folletosReady, false);
	function folletosReady(){
	  $("#misListas-tab").trigger("click");
	}

    $scope.tabActual='contenedor-catalogos-listas';
    $scope.seleccionarTab=function(str){
      $scope.tabActual=str;
      setTimeout(function(){
        var dev_height = window.innerHeight;
        var parent_container_height = dev_height - 90;
        $(".contenedor-ofertastontas").height(parent_container_height);
      },100);
    };

    $scope.mostrarBuscador = false;
    $rootScope.habilitarBusqueda=function(){
      $("#buscarOferta span").hide();
      $("#buscarOferta input").show();
    };

    $scope.productosBusqueda=[];
    $rootScope.buscarOferta=function(){
      var busqueda=$("#buscarOferta input").val();

      var pattern=new RegExp(busqueda, "i");
      if(busqueda==""){
        pattern=new RegExp("[\w]*", "i");
        $scope.mostrarBuscador = false;
        $scope.$apply();
        return;
      }
      //str.search(/w3schools/i);
      $scope.productosBusqueda=[];

      if($scope.catalogosGeneral.length>0){
        for(var i=0;i<$scope.catalogosGeneral.length;i++){
          /*if(pattern.test($scope.catalogosGeneral[i].nombreDistribuidor)){

          }*/
          for(var j=0;j<$scope.catalogosGeneral[i].paginas.length;j++){

            for(var k=0;k<$scope.catalogosGeneral[i].paginas[j].productos.length;k++){
              for(var l=0;l<$scope.catalogosGeneral[i].paginas[j].productos[k].sku.length;l++){
                if(pattern.test($scope.catalogosGeneral[i].paginas[j].productos[k].sku[l].nombre)){
                  var p=$scope.catalogosGeneral[i].paginas[j].productos[k];
                  p.catalogoId=$scope.catalogosGeneral[i].id;
                  p.pagina=j;
                  p.producto=k
                  $scope.productosBusqueda.push(p);
                  break;
                }
                if(pattern.test($scope.catalogosGeneral[i].paginas[j].productos[k].sku[l].codigoBarras)){
                  var p=angular.copy($scope.catalogosGeneral[i].paginas[j].productos[k]);
                  p.catalogoId=$scope.catalogosGeneral[i].id;
                  p.pagina=j;
                  p.producto=k;
                  $scope.productosBusqueda.push(p);
                  break;
                }
              }
            }
          }
        }
      }
      console.log("productios",$scope.productosBusqueda);

      if ($scope.productosBusqueda.length <= 0 ) {
        $scope.mostrarBuscador = false;
      }else{
        $scope.mostrarBuscador = true;
      }
      $scope.$apply();
    };


    $scope.addFromSearch = function(id, pagina,producto){
      var path={};
      path["Tiendas/"+idTienda+"/cuponeras/"+id+"/paginas/"+pagina+"/productos/"+producto+"/agregado"]=true;
      firebase.database().ref().update(path);
      var catalogo;
      for(var i=0;i<$scope.catalogosGeneral.length;i++){
        if($scope.catalogosGeneral[i].id==id){
          catalogo=$scope.catalogosGeneral[i];
          break;
        }
      }

      catalogo.paginas[pagina].productos[producto].agregado=true;
      $scope.insertViewProds(catalogo.paginas[pagina].productos[producto]);
      $scope.calcularContadorProductosAgregadosCatalogoSeleccionado();
      $scope.actualizarTodosTabs( id,catalogo.paginas);
    }

    $rootScope.direccion = "/ofertas_tontas";
    $rootScope.$apply();
  	$scope.catalogosGeneral = [];
  	$scope.catalogosGeneraNuevo = [];
  	$scope.catalogosGeneraListas = [];
    $scope.contNuevos = 0;
    $scope.productosSeleccionadosArray = [];
    $scope.today = function(){
     var todayw = new Date();
     var dd = todayw.getDate();
     if (dd <10 ) {
       dd = "0"+10;
     }
     var mm = todayw.getMonth()+1;
     if(mm < 10){
       mm = "0"+mm;
     }
     var yyyy = todayw.getFullYear();
     var date = yyyy+"-"+mm+"-"+dd;
     return date;
   };

    var transaccionesRef = firebase.database().ref("Tiendas/" + idTienda + "/cuponeras");
    var calcToday = $scope.today();
    transaccionesRef.orderByChild('fechaFin').startAt(calcToday).once("value", function(snapshot) {
      console.log("snapchot",snapshot.val());
      if (snapshot.val() != null) {
        var keys = Object.keys(snapshot.val());
        var folletos = snapshot.val();
        if (keys.length >= 0) {
          for (var i = 0; i < keys.length; i++) {
            var objectFolletos = folletos[keys[i]];
            objectFolletos.id  = keys[i];
            if (objectFolletos.nuevo) {
                $scope.contNuevos = $scope.contNuevos +1;
            }
            $scope.catalogosGeneral.push(objectFolletos);
              if (i == keys.length-1 ){
                $scope.catalogosGeneraNuevo  = $scope.catalogosGeneral;
                $scope.catalogosGeneraListas  = $scope.catalogosGeneral;
                $scope.$apply();
              }
           }
        }
      }
    });

    document.addEventListener("deviceready", folletosReady, false);
    function folletosReady(){
      setTimeout(function(){
        var dev_height = window.innerHeight;
        var parent_container_height = dev_height - 90;
        $(".contenedor-ofertastontas").height(parent_container_height);
      },100);
    }


    $scope.catalogoSeleccionado;
    $scope.indicePaginaActual;
    $scope.contadorProductosAgregadosCatalogoSeleccionado=0;

    $scope.showFolletos = function (data,pagina){
      if (localStorage.getItem('helpCatalogoPV') == null ){
        $("#primera-vez-catalogos").modal('show');
        $("#primera-vez-catalogos").data("data-gen",data);
        $("#primera-vez-catalogos").data("pag-gen",pagina);
       }else{
        console.log("dataa folletos",data);
        if (data.nuevo) {
          var path={};
          path["Tiendas/"+idTienda+"/cuponeras/"+data.id+"/nuevo"]=false;
          firebase.database().ref().update(path);
          if ($scope.contNuevos <= 0) {
            $scope.contNuevos = 0;
          }else{
            $scope.contNuevos = $scope.contNuevos -1;
            $scope.$apply();
          }
          $("#nuevos"+data.id).css("display","none");
        }
        $scope.catalogoSeleccionado=data;
        if(typeof pagina=="undefined"||pagina==null){
          $scope.indicePaginaActual=0;
        }else{
          $scope.indicePaginaActual=pagina;
        }
        $("#sectionImg").css("display","block");
        $("#folletoPrueba").css("display","block");
        $(".contenedor-catalogos").css("display","none");
        $(".contenedor-catalogos-listas").css("display","none");
        $(".bar-catalogos").css("display","none");
        $(".contenedor-catalogos-nuevo").css("display","none");
        $scope.calcularContadorProductosAgregadosCatalogoSeleccionado();

        //setTimeout(function(){
         
          var roomWrapper = $('section').first();
          var imgAux=$("#imgZoom");
          var scale = (roomWrapper.innerWidth()-50) / imgAux.innerWidth();
          var translate=Math.floor((1-scale)*100/2);

          if(scale<1){
            $(".panzoom>div").css("transform","scale("+scale+","+scale+") translate(-"+translate+"%,-"+translate+"%)");
          }
          
          /*var $section = $('section').first();
          $section.find('.panzoom').panzoom({
             //minScale:Math.min(minScaleX, minScaleY),
             //contain: "invert",
            $zoomIn: $section.find(".zoom-in"),
            $zoomOut: $section.find(".zoom-out")
          });*/


        //},100);
      }

    }

    $scope.onloadImage=function(){
      var roomWrapper = $('section').first();
      var imgAux=$("#imgZoom");
      var scale = (roomWrapper.innerWidth()-50) / imgAux.innerWidth();
      var translate=Math.floor((1-scale)*100/2);

      if(scale<1){
        $(".panzoom>div").css("transform","scale("+scale+","+scale+") translate(-"+translate+"%,-"+translate+"%)");
      }
    };

    $scope.decrementarIndicePaginaActual=function(){
      if($scope.indicePaginaActual!=0){
        $scope.indicePaginaActual--;
        $scope.$apply();
      }
    };

    $scope.incrementarIndicePaginaActual=function(){
      if($scope.indicePaginaActual<$scope.catalogoSeleccionado.paginas.length-1){
        $scope.indicePaginaActual++;
        $scope.$apply();
      }
    }

    $scope.calcularContadorProductosAgregadosCatalogoSeleccionado=function(){
      console.log("calcularContadorProductosAgregadosCatalogoSeleccionado");
      var contador=0;
      for(var i=0;i<$scope.catalogoSeleccionado.paginas.length;i++){
        console.log("i",i);
        if(typeof $scope.catalogoSeleccionado.paginas[i].productos!="undefined"
          &&$scope.catalogoSeleccionado.paginas[i].productos!=null){
          for(var j=0;j<$scope.catalogoSeleccionado.paginas[i].productos.length;j++){
            console.log("j",j);
            console.log($scope.catalogoSeleccionado.paginas[i].productos[j].agregado);
            if($scope.catalogoSeleccionado.paginas[i].productos[j].agregado==true){
              contador++;
            }
          }
        }
      }
      console.log("contador",contador);
      $scope.contadorProductosAgregadosCatalogoSeleccionado=contador;
      try{
        $scope.$apply();
      }catch(err){console.log("err",err);};
    }


    $scope.calcularContadorProductosAgregadosListas=function(data){
      console.log("calcularContadorProductosAgregadosCatalogoSeleccionado");
      var contador=0;
      for(var i=0;i<data.paginas.length;i++){
        console.log("i",i);
        if(typeof data.paginas[i].productos!="undefined"&&data.paginas[i].productos!=null){
          for(var j=0;j<data.paginas[i].productos.length;j++){
            console.log("j",j);
            console.log(data.paginas[i].productos[j].agregado);
            if(data.paginas[i].productos[j].agregado==true){
              contador++;
            }
          }
        }
      }
      console.log("contador",contador);
      return contador;

    }

    $scope.insertViewProds = function(object){
      $scope.productosSeleccionadosArray.push(object)
      $scope.$apply();
    }

    $scope.markArea = function(index){
      if (localStorage.getItem('helpCatalogoMA') == null ){
        $("#primera-vez-markArea").modal('show');
        $("#primera-vez-markArea").data('index',index);

      }else{
        var path={};
        path["Tiendas/"+idTienda+"/cuponeras/"+$scope.catalogoSeleccionado.id+"/paginas/"+$scope.indicePaginaActual+"/productos/"+index+"/agregado"]=true;
        firebase.database().ref().update(path);
        $scope.catalogoSeleccionado.paginas[$scope.indicePaginaActual].productos[index].agregado=true;
        $scope.insertViewProds($scope.catalogoSeleccionado.paginas[$scope.indicePaginaActual].productos[index]);
        $scope.calcularContadorProductosAgregadosCatalogoSeleccionado();
        $scope.actualizarTodosTabs($scope.catalogoSeleccionado.id,$scope.catalogoSeleccionado.paginas);

      }

    };

    $scope.removeArea=function(index){
      console.log("index",index);
      var path={};
      path["Tiendas/"+idTienda+"/cuponeras/"+$scope.catalogoSeleccionado.id+"/paginas/"+$scope.indicePaginaActual+"/productos/"+index+"/agregado"]=false;
      firebase.database().ref().update(path);
      $scope.catalogoSeleccionado.paginas[$scope.indicePaginaActual].productos[index].agregado=false;
      $scope.calcularContadorProductosAgregadosCatalogoSeleccionado();
      $scope.actualizarTodosTabs($scope.catalogoSeleccionado.id,$scope.catalogoSeleccionado.paginas);

    };


    $scope.actualizarTodosTabs=function(id,paginas){
      console.log("paginas",paginas);

      if($scope.catalogosGeneral.length>0){
        for(var i=0;i<$scope.catalogosGeneral.length;i++){
          if($scope.catalogosGeneral[i].id==id){
            $scope.catalogosGeneral[i].paginas=paginas;
          }
        }
      }

      if($scope.catalogosGeneraNuevo.length>0){
        for(var i=0;i<$scope.catalogosGeneraNuevo.length;i++){
          if($scope.catalogosGeneraNuevo[i].id==id){
            $scope.catalogosGeneraNuevo[i].paginas=paginas;
          }
        }
      }

      if($scope.catalogosGeneraListas.length>0){
        for(var i=0;i<$scope.catalogosGeneraListas.length;i++){
          if($scope.catalogosGeneraListas[i].id==id){
            $scope.catalogosGeneraListas[i].paginas=paginas;
          }
        }
      }
    };



    $("#catalogos-tab").click(function(){
      $(".contenedor-catalogos").css("display","block");
      $(".contenedor-catalogos-nuevo").css("display","none");
      $(".contenedor-catalogos-listas").css("display","none");
      $("#catalogos-tab").css("border-bottom","4px solid #42c9f9");
      $("#misListas-tab").css("border-bottom","");
      $("#nuevo-tab").css("border-bottom","");

    });
    $("#nuevo-tab").click(function(){
      $(".contenedor-catalogos").css("display","none");
      $(".contenedor-catalogos-nuevo").css("display","block");
      $(".contenedor-catalogos-listas").css("display","none");

      $("#nuevo-tab").css("border-bottom","4px solid #42c9f9");
      $("#misListas-tab").css("border-bottom","");
      $("#catalogos-tab").css("border-bottom","");
    });

    $("#misListas-tab").click(function(){
      $(".contenedor-catalogos").css("display","none");
      $(".contenedor-catalogos-nuevo").css("display","none");
      $(".contenedor-catalogos-listas").css("display","block");

      $("#misListas-tab").css("border-bottom","4px solid #42c9f9");
      $("#nuevo-tab").css("border-bottom","");
      $("#catalogos-tab").css("border-bottom","");
    });
     $scope.viewPage = function(url,data){
     $scope.productosCoords =[];
      $scope.productosCoords = data.productos;
          $scope.$apply();
          console.log("click log",data);
          $("#imgZoom").attr("src",url);
    };

   $scope.mostrarMapa = function(tienda){
      console.log("tiendaa data", tienda);
      $("#modalMapa-cupones").modal("show");
      $("#modalMapa-cupones").modal("show");
      $('#modalMapa-cupones').on("shown.bs.modal", function () {
        var posicion={
          lat:tienda.lat,
          lng:tienda.lng
        };
        var refToMaps = "geo:?z=15&q="+tienda.lat+","+tienda.lng+"&navigate=yes";
            refToMaps = "<a href ="+refToMaps+">Como llegar</a>";
        console.log("tienda",tienda);
        console.log("position",posicion);
        var mapaDiv=$("#mapa-cupones");
        mapaDiv.empty();
        var mapa=new google.maps.Map(document.getElementById('mapa-cupones'),{
          zoom:15,
          center:posicion
        });
        var contentString;
        if (tienda.direccion+"" == "undefined") {
           contentString ="<div> "+tienda.ubicaciones[0].direccion+"<br>"+refToMaps+"</div>";
        }else{
           contentString ="<div> "+tienda.direccion+"<br>"+refToMaps+"</div>";
        }
        var infowindow = new google.maps.InfoWindow({
            content: contentString
          });
        var maker=new google.maps.Marker({
          position:posicion,
          map:mapa,
          title:tienda.nombre
        });
        maker.addListener('click', function() {
            infowindow.open(mapa, maker);
        });
      });
    }

     $scope.mostrarTiendasCercanas = function(id){
      var data=$("#milista-"+id).data("tiendas");
      $("#tiendasCercanas-cuponeras").empty();
      var dataString = JSON.stringify(data);
      var html = '<div class="container">'
      $.each(data,function(){
        console.log("each this",this);
         html = html+"<li class='list-group-item ubicacionTiendaCercana' data-tienda = '"+JSON.stringify(this)+"'> <b>Tienda: </b>"+this.nombre+'<span class="badge badgeNear"><i class="fa fa-map-marker fa-2x" aria-hidden="true" style="color: #ff6b0b;" ></i></span></li>'
      });
      html = html +'</ul></div> ';
      $("#tiendasCercanas-cuponeras").append(html);
      $(".ubicacionTiendaCercana").click(function(){
        var tienda=$(this).data("tienda");
       geocoder = new google.maps.Geocoder();
       console.log("geocoder", geocoder);
       if (geocoder) {
           geocoder.geocode({
               'address': tienda.direccion
           }, function (results, status) {
               if (status == google.maps.GeocoderStatus.OK) {
                 tienda.lat = results[0].geometry.location.lat();
                 tienda.lng = results[0].geometry.location.lng();
               }
                  $scope.mostrarMapa(tienda);
                 $('#modalLoading').modal('hide');
           });
         }
        $("#modalTiendas-cuponeras").modal("hide");
      });

      $("#modalTiendas-cuponeras").modal("show");
    }

      $scope.eliminarAgregarProductoUsado =  function(id,pagina,producto){
        $("#toastConfirmarUsarProducto").modal('show');

          $("#toastConfirmarUsarProducto").data("idOf",id);
          $("#toastConfirmarUsarProducto").data("pagina",pagina);
          $("#toastConfirmarUsarProducto").data("producto",producto);
      }
    $scope.eliminarProductoLista = function(id,pagina,producto){


      console.log("id",id);
      console.log("PAGINA",pagina);
      console.log("PRODUCTO",producto);
      console.log("PRODUCTO",  $scope.catalogosGeneraListas);
      console.log("PRODUCTO",  $scope.catalogosGeneraListas[id].paginas[pagina].productos[producto].agregado);

      var path={};
      path["Tiendas/"+idTienda+"/cuponeras/"+$scope.catalogosGeneraListas[id].id+"/paginas/"+pagina+"/productos/"+producto+"/agregado"]=false;
      firebase.database().ref().update(path);
      $scope.catalogosGeneraListas[id].paginas[pagina].productos[producto].agregado=false;

      $scope.actualizarTodosTabs($scope.catalogosGeneraListas[id].id,$scope.catalogosGeneraListas[id].paginas);

      $scope.$apply();
  };



    $scope.handleClick = function(data) {
    console.log("Clicked, new value = ",data.checked);
    }

      $scope.agregarProductoUsado = function(){
        var id = $("#toastConfirmarUsarProducto").data("idOf");
        var pagina = $("#toastConfirmarUsarProducto").data("pagina");
        var producto = $("#toastConfirmarUsarProducto").data("producto");
        var path={};
        path["Tiendas/"+idTienda+"/cuponeras/"+$scope.catalogosGeneraListas[id].id+"/paginas/"+pagina+"/productos/"+producto+"/utilizado"]=true;
        firebase.database().ref().update(path);

        path["Tiendas/"+idTienda+"/cuponeras/"+$scope.catalogosGeneraListas[id].id+"/paginas/"+pagina+"/productos/"+producto+"/agregado"]=false;
        firebase.database().ref().update(path);

        $scope.catalogosGeneraListas[id].paginas[pagina].productos[producto].utilizado=true;
        $scope.catalogosGeneraListas[id].paginas[pagina].productos[producto].agregado=false;
        $scope.actualizarTodosTabs($scope.catalogosGeneraListas[id].id,$scope.catalogosGeneraListas[id].paginas);
        $scope.$apply();
        $("#toastConfirmarUsarProducto").modal('hide');
    };



  $scope.showProductosSeleccionados = function(){
    $(".contenedor-catalogos").css("display","none");
    $(".contenedor-catalogos-nuevo").css("display","none");
    $(".contenedor-catalogos-listas").css("display","block");
    $("#misListas-tab").css("border-bottom","4px solid #42c9f9");
    $("#nuevo-tab").css("border-bottom","");
    $("#catalogos-tab").css("border-bottom","");
    $("#sectionImg").css("display","none");
    $(".bar-catalogos").css("display","block");
    $scope.tabActual='contenedor-catalogos-listas';
    setTimeout(function(){
      var dev_height = window.innerHeight;
      var parent_container_height = dev_height - 90;
      $(".contenedor-ofertastontas").height(parent_container_height);
    },100);
  }

  $scope.closeModalPV = function(){
   $("#primera-vez-catalogos").modal('hide');
   localStorage.setItem('helpCatalogoPV',true);
   var data = $("#primera-vez-catalogos").data("data-gen");
   var pagina = $("#primera-vez-catalogos").data("pag-gen");

   if (data.nuevo) {
     var path={};
     path["Tiendas/"+idTienda+"/cuponeras/"+data.id+"/nuevo"]=false;
     firebase.database().ref().update(path);
     if ($scope.contNuevos <= 0) {
       $scope.contNuevos = 0;
     }else{
       $scope.contNuevos = $scope.contNuevos -1;
       $scope.$apply();
     }
     $("#nuevos"+data.id).css("display","none");
   }
   $scope.catalogoSeleccionado=data;
   if(typeof pagina=="undefined"||pagina==null){
     $scope.indicePaginaActual=0;
   }else{
     $scope.indicePaginaActual=pagina;
   }
   $("#sectionImg").css("display","block");
   $("#folletoPrueba").css("display","block");
   $(".contenedor-catalogos").css("display","none");
   $(".bar-catalogos").css("display","none");
   $(".contenedor-catalogos-nuevo").css("display","none");
   $scope.calcularContadorProductosAgregadosCatalogoSeleccionado();
  }

    $scope.closeModalMA = function(){
     $("#primera-vez-markArea").modal('hide');
     localStorage.setItem('helpCatalogoMA',true);
     var index = $("#primera-vez-markArea").data('index');
     var path={};
     path["Tiendas/"+idTienda+"/cuponeras/"+$scope.catalogoSeleccionado.id+"/paginas/"+$scope.indicePaginaActual+"/productos/"+index+"/agregado"]=true;
     firebase.database().ref().update(path);
     $scope.catalogoSeleccionado.paginas[$scope.indicePaginaActual].productos[index].agregado=true;
     $scope.insertViewProds($scope.catalogoSeleccionado.paginas[$scope.indicePaginaActual].productos[index]);
     $scope.calcularContadorProductosAgregadosCatalogoSeleccionado();
    }

    $rootScope.buscarScan = function(){

        $("#buscarOferta input").val("");
        picker.show(function(a){
          var scancode = a.newlyRecognizedCodes[0].data;
          $("#buscarOferta input").val(scancode);
          $rootScope.buscarReto();
        }, null, function (error) {
                           cloudSky.zBar.scan({
                               text_title:"",
                               text_instructions:"",
                               drawSight:true,
                                 preferFrontCamera : true, // iOS and Android
                                 showFlipCameraButton : true, // iOS and Android
                                 drawSight: (device.platform == "Android" || device.platform == "android"),
                                 "prompt" : "Place a barcode inside the scan area", // supported on Android only
                                 "formats" : "QR_CODE,PDF_417", // default: all but PDF_417 and RSS_EXPANDED
                                 "orientation" : "portrait" // Android only (portrait|landscape), default unset so it rotates with the device
                             },
                             function (a) {
                              console.log("1",a);
                                  var scancode = a;
                                  $("#buscarOferta input").val(scancode);
                                  $rootScope.buscarReto();
                             },
                             function (error) {
                                  $scope.errorShow(" <strong>¡Ups!</strong> No fue posible leer el código de barras.");
                             }
                        );
                        });
        picker.startScanning();
    }

    $rootScope.backHeader = function(){
      if($(".modal.in").length>0){
          $(".modal.in").modal("hide");
          return;
        }else if($("#sectionImg:visible").length>0){
                $("#sectionImg").hide();
                $(".contenedor-ofertastontas").show();
                $(".bar-catalogos").show();
                return;
              }else {
                window.location = "#home";
              }
  	}


 });
