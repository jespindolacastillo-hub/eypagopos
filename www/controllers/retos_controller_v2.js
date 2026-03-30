app.filter('cortarTexto', function(){
  return function(input, limit){
	if(typeof input ==="undefined" || input == "")
		return "";
    return (input.length > limit) ? input.substr(0, limit)+'...' : input;
  };
})

app.controller('retosControllerV2',function($scope, $location, $rootScope, $sce,$modalVM,s3ImagePath,s3ConfigService){
  $rootScope.direccion = "/retos";
    $scope.retosArray = [];
	  $scope.allRetosArray = [];
    $scope.montoMaximo = 0;
    $scope.porcentajeAcumulado = 0;
    $scope.porcentajeAcumuladoFaltante = 0;
    $scope.objetivo = 0;
    $scope.montoGanado = 0;
    $scope.numAplicados = 0;/**/
    $scope.totalOportunidades = 0;
    $scope.recompesaNumAplicados = 0;
    $scope.recompesaTotalOportunidades = 0;
    $scope.hasGanado = 0;
    $scope.retosLength = 0;
	  $scope.filtro = {};

	/*Inicializa variables de filtro*/
	$scope.filtro.ordenReto = 'recompensa';
	$scope.filtro.historial = {};
	$scope.filtro.historial.cumplido = true;
	$scope.filtro.historial.noCumplido = true;
	$scope.filtro.tipoReto = {todos:true,compra:false,venta:false,ejecucion:false};
	$scope.filtro.fabricante = [];
	$scope.filtro.fabricante[0] = true;

  $scope.recompesaPorcentajeAcumulado = 0;
  $scope.totalGanar = 0;

  $scope.config = [];




$scope.retosInternos = {};
    $scope.goBolsaFabricante = function(){
       $location.path("/bolsa_fabricante");
      navigator.vibrate(50);
    }

    $scope.deselectNew = function(idReto, retos){
      console.log("deselect nuevo ",idReto);
      $("#hide"+idReto).css("display","none");
      $scope.showDetail(idReto,retos);
      var nowNew = firebase.database().ref("Tiendas/"+idTienda+"/retos/"+idReto+"/status");
      nowNew.transaction(function(currentRank) {
        return 1;
      });

      $scope.allRetosArray.forEach(function(item){
        if (item.idReto == idReto) {
          item.status = 1;
          $scope.$apply();
        }
      });

    }

        $scope.deselectNewGrupo = function(retos){
           $("#hide"+retos.idReto).css("display","none");
          $scope.showDetailGrupo(retos.idReto,retos);

          retos.retosAgrupados.forEach(function(item){
            console.log("updates",item);
            var nowNew = firebase.database().ref("Tiendas/"+idTienda+"/retos/"+item.idReto+"/status");
            nowNew.transaction(function(currentRank) {
              return 1;
            });
          });

        }

    $scope.validarFoto = function(idReto,status,tipoReto,validacionManual){
      if(angular.element(document.getElementById("trigger")).scope().isTPV){
        $("#modal-descargarApp").modal("show");
        return;
      }
      cordova.plugins.diagnostic.requestCameraAuthorization(function(status) {
        $('#modal-validarVenta').data('idReto',idReto);
        $('#modal-validarVenta').data('tipoReto',tipoReto);
        $('#modal-validarVenta').data('validacionManual',validacionManual);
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
        try{
			navigator.camera.getPicture(onSuccess, onFail, options);

			function onSuccess(imageData) {
				// if (device.platform == "Android" || device.platform == "android") {
					/*Crop Image Plugin Code*/
					plugins.crop(function success (data) {
					  console.log(data);
					  url2Base64('#img-to-send',data);
					},
					function fail () {

					}, imageData, {quality:100,keepingAspectRatio:false,correctOrientation: true});
				// }
				// else
				// {
				// 	plugins.crop(function success (data) {
				// 	  console.log(data);
				// 	  $('#img-to-send').attr("src",data);
				// 	},
				// 	function fail () {
        //
				// 	}, imageData, {quality:100,keepingAspectRatio:false,correctOrientation: true});
				// }
			}

			function onFail(message) {
				$scope.errorShow("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > AppD00 > Permisos.");
			}
        }catch(err){
          console.log("·errr",err);
        }

        setTimeout(function(){
          $("#modal-validarVenta").modal('show');
          $('#cantidadValidacion').val("");
        },1000);
      },function(err){
        $scope.errorShow("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > AppD00 > Permisos.")
      });



    }
    $scope.makeRetos = function (snapshot){

        // var retosDisponibles = Object.keys(snapshot.val());
        var objectRetos;

          objectRetos =  Object.keys(snapshot.val());


        $scope.retosLength = objectRetos.length;
        var retosGrupos = [];
        var retosOrdinarios = [];
        objectRetos.forEach(function(item,index){
          var reto;

            reto = snapshot.child(item).val();

          if (reto.retosGrupo != undefined) {
            retosGrupos.push(item);

            if (!$scope.$$phase) $scope.$apply();
          }else{
            retosOrdinarios.push(item);
            if (!$scope.$$phase) $scope.$apply();

          }
        });
        console.log("agrupados",retosGrupos);
        console.log("retosOrdinarios",retosOrdinarios);

        var retosProcesados = {};
        retosGrupos.forEach(function(item){
          var agrupar  = angular.copy(snapshot.child(item).val());
          var grupoReto = [];
            agrupar.retosAgrupados =[];
          agrupar.cumplidos = 0;
          agrupar.totalGanar = 0;
          for (var i = 0; i < agrupar.retosGrupo.length; i++) {
              var indexToRemove = agrupar.retosGrupo.indexOf(agrupar.retosGrupo[i]);
              if(objectRetos.indexOf(agrupar.retosGrupo[i]) > -1){
              var retoToAdd = snapshot.child(agrupar.retosGrupo[i]).val();
              console.log("agregar",retoToAdd);
            //  if (typeof agrupar.idReto != 'undefined') {
                // console.log("asssss",retoToAdd.idReto);
                // console.log("asssss",agrupar.retosGrupo[i]);
                  agrupar.totalGanar = agrupar.totalGanar + retoToAdd.montoPremio;
                  retoToAdd.idReto = agrupar.retosGrupo[i];
                  retoToAdd.nRetoAvc= (i+1/agrupar.retosGrupo.length)*100;
                  if (retoToAdd.status == 3) {
                    agrupar.cumplidos = agrupar.cumplidos+1;
                  }
              agrupar.retosAgrupados.push(retoToAdd);
              grupoReto[item] = agrupar;
              console.log("remover",indexToRemove);
              if (indexToRemove > -1) {
                  agrupar.retosGrupo.splice(indexToRemove, 1);
                  i = i-1;
              }
              agrupar.isGrupo = true;
              agrupar.idReto = item;
              console.log("agregar retoi agrupado",agrupar);
           }
        }
        agrupar.porcentajeAvance = (agrupar.cumplidos/agrupar.retosGrupo.length)*100
          console.log("el procesado ",retosProcesados[agrupar.grupoReto]);
          if (retosProcesados[agrupar.grupoReto] == undefined) {
            retosProcesados[agrupar.grupoReto] = agrupar;
            retosOrdinarios.push(agrupar.grupoReto);
          }
        });
        var objectNuevo;


         objectNuevo = $.extend({}, retosProcesados, snapshot.val());


        console.log("el nuevo ",retosOrdinarios);
        console.log("el nuevo ",retosProcesados);
        $scope.auxFabricantes=[];
        retosOrdinarios.forEach(function(item,index){
          var reto = objectNuevo[item];
          console.log("retoo",reto);
          var montoPremio = parseInt(reto.montoPremio,10 );
          console.log("monto premio",montoPremio);
          montoPremio = Math.round(montoPremio * 100) / 100;
          reto.montoPremio = (montoPremio).toFixed(2);
          console.log("monto premio",item);
          console.log("monto oferid",reto.oferId);
          if (reto.oferId > 0) {console.log("monto oferid > 0");}else{ console.log("monto oferid == 0")};
          if (reto.oferId > 0) {
            // reto.objetivo = ;
            console.log("APLICADOS ",reto.aplicados);
            console.log("APLICADOS ",reto.maxAplicar);
            reto.porcentajeAvance = parseInt(reto.aplicados*100/reto.maxAplicar);
            if (reto.porcentajeAvance > 100) {
              reto.porcentajeAvance = 100;
            }
          }else{

            reto.porcentajeAvance = parseInt(reto.cantidadAvance*100/reto.objetivo);
            if (isNaN(reto.porcentajeAvance)) {
              reto.porcentajeAvance = 0;
            }

            if (reto.porcentajeAvance > 100) {
              reto.porcentajeAvance = 100;
            }
          }

          reto.hasGanado =  parseFloat(reto.aplicados * parseFloat(reto.montoPremio));



          console.log("objetivo has ganado", reto.hasGanado );
          console.log("objetivo calculado",reto.porcentajeAvance);
          console.log("objetivo calculado",reto.tipoMedida);
          reto.porcentajeFaltante = 100-reto.porcentajeAvance ;
          reto.idReto = item;
          //Validaciónes para Reto de Ejecución de Dos Fases
          var ejecucionDosFases = false;

          if(reto.tipoReto == 2 && reto.cantidadDias > 0){
             ejecucionDosFases = true;
             reto.displayFase1 = true;
             reto.displayFase1success = false;
             reto.displayFase2 = false;
             reto.displayFase2success = false;

            if(reto.inicioReto){
               reto.displayFase1 = false;
               reto.displayFase1success = true;
               var res = reto.inicioReto.split("-");
               var diaInicio = new Date(res[0],(res[1]-1),res[2]);
               var hoy = new Date();
               var dif = hoy.setTime(hoy.getTime() - diaInicio.getTime());
               dif=hoy.getDate();
               reto.diaActual=dif;
               if(reto.diaActual == reto.cantidadDias){
                    reto.displayFase2 = true;
               }
               if(reto.status!=1 && reto.diaActual >= reto.cantidadDias){
                  reto.porcentajeAvance=100;
                  reto.diaActual=reto.cantidadDias;
                  reto.displayFase2=false;
                  reto.displayFase2success=true;
               }else{
                   if(reto.diaActual <= reto.cantidadDias){
                      reto.porcentajeAvance=(100*reto.diaActual)/reto.cantidadDias;
                      reto.cantidadAvance=reto.diaActual;
                   }else{
                    reto.porcentajeAvance=100;
                    reto.diaActual=reto.cantidadDias;
                    reto.cantidadAvance=reto.cantidadDias;
                   }
               }
            }
           }

          reto.ejecucionDosFases = ejecucionDosFases;
          //Validaciónes para Reto de Ejecución de Dos Fases -FIN

            //$scope.retosArray.push(reto);
            // var refs = firebase.database().ref("avanceReto");
            // refs.equalTo(item;+"").on("value", function(snapshot) {
            //   console.log("avance reto",snapshot);
            // });
        if (reto.tipoReto == 1 || reto.tipoReto == 2 ) {
          firebase.database().ref("avanceRetoTienda/"+idTienda+"/").orderByChild("idReto").equalTo(item+"").once("value",function(snaps){
            if (snaps.val() != null) {
              var objectAvances =  Object.keys(snaps.val());
                var avanceArr = [];
                objectAvances.forEach(function(itemAvance, index){
                  //var avanceArr = [];
                  var avanceFB = angular.copy(snaps.child(itemAvance).val());
                  if (avanceFB.tiendaId == infoService.idTienda) {
                    avanceArr.push(avanceFB);
                    reto.avance = angular.copy(avanceArr);
                    if (!$scope.$$phase) $scope.$apply();
                  }

              });
            }
          });
        }



        if (reto.status == 3) {
          firebase.database().ref("moviminetosBolsa").orderByChild("retoId").equalTo(item+"").once("value",function(snaps){
            if (snaps.val() != null) {
              var objectAvances =  Object.keys(snaps.val());
                var movBolsa = [];
                objectAvances.forEach(function(itemAvance, index){
                  var avanceFB = angular.copy(snaps.child(itemAvance).val());
                  avanceFB.fecha  = avanceFB.fecha.split(" ")[0];
                  firebase.database().ref("Tiendas/"+idTienda+"/bolsaFabricante/"+avanceFB.fabId).once("value",function(snapsf){
                    if (snapsf.val() != null) {
                      console.log(snapsf.val());
                      console.log(snapsf.val().logoFab);
                      avanceFB.logoFab = snapsf.val().logoFab;
                      movBolsa.push(avanceFB);
                      reto.movimientosBolsa = angular.copy(movBolsa);
                      console.log("elementos en el reto ",reto);
                      if (!$scope.$$phase) $scope.$apply();
                    }

                  });
              });
            }
          });
        }

        if($scope.auxFabricantes.indexOf(reto.fabId)==-1){
          $scope.auxFabricantes.push(reto.fabId);
        }

        $scope.retosArray.push(reto);
        $scope.allRetosArray.push(reto);
        if (index == objectRetos.length-1) {
          $('#modalLoadingRetos').modal('hide');

          ///
          //FABRICANTE
          ///
          firebase.database().ref("catalogos/fabricantes").once("value",function(snapshot){
          //firebase.database().ref("Tiendas/"+idTienda+"/bolsaFabricante").once("value",function(snapshot){
          $scope.fabricantesArray=[];
            var fabricantes=snapshot.val();
            if(typeof fabricantes!="undefined"||fabricantes!=null){
              var keys=Object.keys(fabricantes);
              if(keys.length>0){
                for(var i=0;i<keys.length;i++){
                  var fabricante=fabricantes[keys[i]];
                  fabricante.id=keys[i];
                  var aux=angular.copy(fabricante);
                  aux.conBorder=true;

                  if($scope.auxFabricantes.indexOf(parseInt(fabricante.id))!=-1){
                    $scope.fabricantesArray.push(aux);
                  }

                }
                $scope.$apply();

                var lastItems=$(".col-xs-6.con-imagen.conBorder.fabricante");
                lastItems.slice(lastItems.length - 2).removeClass("conBorder");
                $('#modalLoadingRetos').modal('hide');

                if (!$scope.$$phase) $scope.$apply();

              }
            }
          });
          // $scope.allRetosArray = angular.copy($scope.retosArray);
              if (!$scope.$$phase) $scope.$apply();
        }
        });

    }

    $scope.monthString = "";

    $scope.getRetos = function(){
      var day = new Date().getDate();
      var month = (new Date().getMonth()+1);
      var calcToday = new Date().getFullYear()+"-"+(month<=9 ? '0' + month:month )+"-"+(day<=9 ? '0' + day:day );
      var monthArray = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
      console.log("month",calcToday);
      montNumber = new Date().getMonth();
      $scope.monthString = monthArray[montNumber];

      if ($rootScope.networkStatusConnection) {
        firebase.database().ref("Tiendas/"+idTienda+"/retos").orderByChild('fechaFin').startAt(calcToday).once("value",function(snapshot){
          if (typeof snapshot.val() != undefined && snapshot.val() != null) {
            $scope.makeRetos(snapshot);
          }
      });
    }


      if (!$scope.$$phase) $scope.$apply();

    };

    $scope.getVigentesAvance = function(){
      $('#modalLoadingRetos').modal('show');

      firebase.database().ref("Tiendas/"+idTienda+"/retosContadores/").on("value",function(snapshot){
        if (typeof snapshot.val() != undefined && snapshot.val() != null) {

            var objectAvances =  Object.keys(snapshot.val());
            objectAvances.forEach(function(item){
              var avance = snapshot.child(item).val();
              console.log("chidle",item);
              if (item == "vigentes") {
                $scope.montoMaximo =  avance.montoMaximo.toFixed(2);
                $scope.porcentajeAcumulado = (avance.montoGanado * 100)/ avance.montoMaximo;
                $scope.porcentajeAcumulado = $scope.porcentajeAcumulado.toFixed(2);
                $scope.montoGanado = avance.montoGanado;
                $scope.porcentajeAcumuladoFaltante = 100 - $scope.porcentajeAcumulado ;
                $scope.objetivo  = avance.montoMaximo;
                $scope.numAplicados = avance.numAplicados;
                $scope.totalOportunidades = avance.totalOportunidades
                $scope.totalGanar = avance.montoMaximo - avance.montoGanado
                if ($scope.totalGanar < 0) {
                  $scope.totalGanar = 0;
                }
                if (!$scope.$$phase) $scope.$apply();
              }else {
                $scope.recompesaMontoMaximo =  avance.montoMaximo.toFixed(2);
                $scope.recompesaPorcentajeAcumulado = (avance.montoGanado * 100)/ avance.montoMaximo;
                $scope.recompesaPorcentajeAcumulado = $scope.recompesaPorcentajeAcumulado.toFixed(2);
                $scope.recompesaMontoGanado = avance.montoGanado;
                $scope.recompesaPorcentajeAcumuladoFaltante = 100 - $scope.recompesaPorcentajeAcumulado ;
                $scope.recompesaObjetivo  = $scope.recompesaMontoMaximo ;
                $scope.recompesaNumAplicados = avance.numAplicados;
                $scope.recompesaTotalOportunidades = avance.totalOportunidades
                if (!$scope.$$phase) $scope.$apply();

              }
            });
            $('#modalLoadingRetos').modal('hide');
            // $(".container-retos").height(window.innerHeight-($(".dinamicNavBar2").height() + $(".tabRetos").height() + 20));

            if (!$scope.$$phase) $scope.$apply();



        }else{
          $('#modalLoadingRetos').modal('hide');

        }

      });

    }

    document.addEventListener("deviceready", retosReady, false);
    $scope.mostrarFiltro = true;


    function retosReady(){
      if(!$rootScope.isTPV){
         $rootScope.showVideoTutorial("retos");
      }


         /*if(window.localStorage.getItem("ayudaRetos")==null){
          setTimeout($rootScope.pintarAyuda,1000);
          window.localStorage.setItem("ayudaRetos",true);
        }*/



       $('#modalLoadingRetos').modal('show');
      $(".tabRetos").click(function(){
        if($rootScope.networkStatusConnection)
        {
          $(".tabRetos").removeClass("orange-gradient");
          $(this).addClass("orange-gradient");
          if($(this).children("hr").hasClass("hrActiveAvances")){
            $(".hrActiveAvances").css("display","block");
            $(".hrActiveRetos").css("display","none");


          }else{
            $(".hrActiveAvances").css("display","none");
            $(".hrActiveRetos").css("display","block");
          }
          $(".div-tabReto").hide();
          var mostrar = $(this).data("mostrar");
          $("#"+mostrar).show();
          //
          // if ($(".hrActiveAvances").css("display") == 'block') {
          //   $(".hrActiveAvances").css("display","none");
          // }else{
          //   $(".hrActiveAvances").css("display","block");
          // }
          //
          // if ($(".hrActiveRetos").css("display") == 'block') {
          //   $(".hrActiveRetos").css("display","none");
          // }else{
          //   $(".hrActiveRetos").css("display","block");
          // }

          //QUITAR FILTRO
          tabSeleccionado=$(".tabRetos.orange-gradient").data("mostrar");//$(this).data("mostrar");
          switch(tabSeleccionado){
            case "avance-retos":
            $scope.mostrarFiltro = false;
              // $(".container-filtro").hide();
              $(".container-retos").height(window.innerHeight-($(".dinamicNavBar2").height() + $(".tabRetos").height() + 50));
              $(".noretos").hide();
              $scope.getVigentesAvance();
              if (!$scope.$$phase) $scope.$apply();


              break;
            default:
            $scope.mostrarFiltro = true;
              // $(".container-filtro").show();
              $(".noretos").show();
              $(".container-retos").height(window.innerHeight-($(".dinamicNavBar2").height() + $(".tabRetos").height() + $(".container-filtro").height()+55));
              if (!$scope.$$phase) $scope.$apply();

          }
        }
        else {
          toast("Error de conexión", 2000);
        }
      });
      setTimeout(function(){
          $scope.getRetos();
          //$scope.getVigentesAvance();
      },1000);



        $(".container-retos").height(window.innerHeight-($(".dinamicNavBar2").height() + $(".tabRetos").height() + $(".container-filtro").height()));
        setTimeout(function(){
            $(".container-retos").height(window.innerHeight-($(".dinamicNavBar2").height() + $(".tabRetos").height() + $(".container-filtro").height()));
        },2000);

        firebase.database().ref("catalogos/fabricantes").once("value",function(snapshot){
          $scope.fabricantesArray=[];
          var fabricantes=snapshot.val();
          if(typeof fabricantes!="undefined"||fabricantes!=null){
            var keys=Object.keys(fabricantes);
            if(keys.length>0){
              for(var i=0;i<keys.length;i++){
                var fabricante=fabricantes[keys[i]];
                fabricante.id=keys[i];
                var aux=angular.copy(fabricante);
                aux.conBorder=true;

                // if($scope.auxFabricantes.indexOf(parseInt(fabricante.id))!=-1){
                  $scope.fabricantesArray.push(aux);
                // }

              }
              console.log("$scope.fabricantesArray",$scope.fabricantesArray);

              var lastItems=$(".col-xs-6.con-imagen.conBorder.fabricante");
              lastItems.slice(lastItems.length - 2).removeClass("conBorder");
              $('#modalLoadingRetos').modal('hide');

              if (!$scope.$$phase) $scope.$apply();


            }
          }
        });

    }

  //}

  //cambios de DANO reto ejecucion - inicio
$scope.fotoValidacionEjecucion = function(dataValidation,fase,index){
  if(angular.element(document.getElementById("trigger")).scope().isTPV){
    $("#modal-descargarApp").modal("show");
    return;
  }
  cordova.plugins.diagnostic.requestCameraAuthorization(function(status) {

      console.log("datavalidation",dataValidation.trim());
      if (typeof dataValidation != 'object') {
        dataValidation = JSON.parse(dataValidation.replace(/(\r\n|\n|\r)/gm,""));
      }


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

      try{
        navigator.camera.getPicture(function(imageData){
          console.log("success",imageData);
          var functionProccess = function(){
                  $( ".loading_retos_text" ).html( "Subiendo imagen..." );
                  $('#modalLoadingRetos').modal('show');
                  var data2 = $("#img-ejec").prop("src");
                  $scope.s3UploadImagenReto(data2,function(url){
                  objectValidation = {};
                  objectValidation.fecha = getTimeStamp();
                  objectValidation.idReto = dataValidation.idReto;
                  objectValidation.tiendaId = parseInt(idTienda);
                  objectValidation.imagen = url;
                  if(dataValidation.listaProd){
                    console.log("lista de prod",dataValidation.listaProd);
                    if(dataValidation.listaProd.length >0 && dataValidation.listaVec.length > 0){
                      objectValidation.estatus = 4;
                    } else {
                      objectValidation.estatus = 1;
                    }
                    } else {
                      objectValidation.estatus = 1;
                    }

                  objectValidation.tipoReto = parseInt(dataValidation.tipoReto);
                  objectValidation.movilId = parseInt(infoService.idUsuarioOrigen);
                  objectValidation.fase = fase;
                  objectValidation.imagenesComparacion = dataValidation.imagenesComparacion;
                  console.log("ejecucion",dataValidation);
                  objectValidation.vigencia = dataValidation.fechaFin;
                  if (typeof dataValidation.afiliacion != undefined) {
                    dataValidation.afiliacion = dataValidation.afiliacion+"";
                  }else {
                    dataValidation.afiliacion = "0";
                  }
                  console.log("el validacion",dataValidation);
                  console.log("scope array",$scope.allRetosArray);
                  $scope.allRetosArray.forEach(function(item){
                    if (item.idReto == objectValidation.idReto) {
                      if (item.avance != undefined) {
                        item.avance.push(objectValidation);
                        $scope.$apply();
                      }else {
                        item.avance = [];
                        item.avance.push(objectValidation);
                        $scope.$apply();
                      }
                    }
                  });

                  if (typeof angular.element(document.getElementById("reto"+objectValidation.idReto)).scope().retosInternos.avance == 'undefined') {
                    console.log("AVANCE ","YES");
                    angular.element(document.getElementById("reto"+objectValidation.idReto)).scope().retosInternos.avance = [];
                    angular.element(document.getElementById("reto"+objectValidation.idReto)).scope().retosInternos.avance.push(objectValidation);
                  }else{
                    console.log("AVANCE ","NO");
                    angular.element(document.getElementById("reto"+objectValidation.idReto)).scope().retosInternos.avance.push(objectValidation);
                  }

                var insertNewValidation= {};
                var newPostKey = firebase.database().ref().child('/avanceRetoTienda/').push().key;
                insertNewValidation["/avanceRetoTienda/"+idTienda+"/"+newPostKey] = objectValidation;
                firebase.database().ref().update(insertNewValidation);

                var doValidation = firebase.database().ref("Tiendas/"+idTienda+"/retos/"+dataValidation.idReto+"/status");
                doValidation.transaction(function(currentRank) {
                return 2;
                });
                if (!$scope.$$phase) $scope.$apply();
                if(fase == 1){
                  var date = new Date();
                  var res = date.setTime(date.getTime() + ((dataValidation.cantidadDias-1) * 24 * 60 * 60 * 1000));
                  date = new Date();
                  var dateF = new Date(res);
                  var dia = date.getDate();
                  var mes = date.getMonth()+1;
                  var diaF = dateF.getDate();
                  var mesF = dateF.getMonth()+1;
                  var seconds = date.getSeconds();
                  var mins = date.getMinutes();
                  var hours = date.getHours();


                firebase.database().ref("Tiendas/"+idTienda+"/retos/"+dataValidation.idReto+"/inicioReto").set(date.getFullYear()+"-"+(mes<=9 ? '0' + mes:mes )+"-"+(dia<=9 ? '0' + dia:dia));
                firebase.database().ref("Tiendas/"+idTienda+"/retos/"+dataValidation.idReto+"/finalReto").set(dateF.getFullYear()+"-"+(mesF<=9 ? '0' + mesF:mesF )+"-"+(diaF<=9 ? '0' + diaF:diaF));

                  var res = dataValidation.fechaFin.split("-");
                  var diaFin = new Date(res[0],(res[1]-1),res[2]);
                  var dif =diaFin.getTime() - dateF.getTime();

                  if(dif < 0){
                    firebase.database().ref("Tiendas/"+idTienda+"/retos/"+dataValidation.idReto+"/fechaFin").set(dateF.getFullYear()+"-"+(mesF<=9 ? '0' + mesF:mesF )+"-"+(diaF<=9 ? '0' + diaF:diaF));
                  }

                 $scope.retosArray[index].displayFase1=false;
                $scope.retosArray[index].displayFase1success=true;
                $scope.retosArray[index].porcentajeAvance=100/dataValidation.cantidadDias;
                $scope.retosArray[index].cantidadAvance=1;
                //$("#diaActual"+id).text("Día 1/"+dataValidation.cantidadDias);

                var obj = {
                  'createDate'    :  (date.getFullYear()+"-"+(mes<=9 ? '0' + mes:mes )+"-"+(dia<=9 ? '0' + dia:dia)),
                  'createHour'    :  ((hours<=9 ? '0'+ hours:hours )+":"+(mins<=9 ? '0'+ mins:mins )+":"+(seconds<=9 ? '0'+ seconds: seconds)),
                  'scheduleFor'   :  (dateF.getFullYear()+"-"+(mesF<=9 ? '0' + mesF:mesF )+"-"+(diaF<=9 ? '0' + diaF:diaF)),
                  'createUserType':  "Virtual Market",
                  'extras'        :  "",
                  'msg'           :  "Recuerda completar el Reto de Ejecución",
                  'msgType'       :  1,
                  'tienda'        :  idTienda,
                  'url'           :  ""
                };
                console.log("Notificación Programada:",obj);

                var newKey = firebase.database().ref("NotificacionesProgramadas").push().key;
                firebase.database().ref("NotificacionesProgramadas/"+newKey).set(obj);
                } else if(fase == 2){
                $scope.retosArray[index].displayFase2=false;
                $scope.retosArray[index].displayFase2success=true;
                } else{
                $scope.retosArray[index].status=2;
                }

                if (!$scope.$$phase) $scope.$apply();
                setTimeout(function () {
                  $('#modalLoadingRetos').modal('hide');
                }, 2000);
                },function(err){
                  $('#modalLoadingRetos').modal('hide');
                  $( ".loading_retos_text" ).html( "Actualizando Información" );
                  console.log("error",err);
                });
              };

			// if (device.platform == "Android" || device.platform == "android") {
				plugins.crop(function success (data) {
					console.log(data);
					url2Base64('#img-ejec',data,functionProccess);
				},
				function fail () {

				}, imageData, {quality:100,keepingAspectRatio:false,correctOrientation: true});
			// }else{
			// 	plugins.crop(function success (data) {
			// 		console.log(data);
			// 		$('#img-to-send').attr("src",data);
			// 		functionProccess();
			// 	},
			// 	function fail () {
      //
			// 	}, imageData, {quality:100,keepingAspectRatio:false,correctOrientation: true});
			// }
        },
         function(err){
           console.log("err",err);
         },options);
      }catch(ex){
        console.log("error fotho",ex);

      }


  },function(err){
    $scope.errorShow("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > AppD00 > Permisos.");
  });

}
//cambios de DANO reto ejecucion - fin

    $scope.historial=function(seleccion){

      var activar=!$("#"+seleccion).hasClass("selected");

      $(".historial").removeClass("selected");
      if(activar){
        $("#"+seleccion).addClass("selected");
      }
    };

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
	*   se activara el de "Todos" (Tipo Reto)	*
	*********************************************/
	$scope.checkFilterType = function()
	{
		var banFilterType = false;
		$scope.filtro.tipoReto.todos = false;
		$.each($scope.filtro.tipoReto,function(index,value){
			if(value)
			{
				banFilterType = true;
			}
		});

		if(!banFilterType)
			$scope.filtro.tipoReto.todos = true;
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

	/********************************************
	*	@date: 06-09-2017						*
	*	@author: ngarcia						*
	*											*
	*	Funcion para realizar filtros y 		*
	*   ordenamiento.							*
	*********************************************/
    $scope.realizarFiltros=function(){
		$scope.checkFilterType();
		$scope.checkFilterFab();
		//Generar Filtro por Tipo
		$scope.retosArrayTipo = [];

		if($scope.filtro.tipoReto.todos)
		{
			$scope.retosArrayTipo = angular.copy($scope.allRetosArray);
		}
		else
		{
			var arrayTypeSelect = [];
			if($scope.filtro.tipoReto.compra)
				arrayTypeSelect.push(1);
			if($scope.filtro.tipoReto.ejecucion)
				arrayTypeSelect.push(2);
			if($scope.filtro.tipoReto.venta)
				arrayTypeSelect.push(3);

			$.each($scope.allRetosArray,function(index,value){
				if(arrayTypeSelect.indexOf(value.tipoReto) > (-1))
				{
					$scope.retosArrayTipo.push(value);
				}
			});
		}

		//Generar Filtro Por Fabricante
		$scope.retosArrayFab = [];
		if($scope.filtro.fabricante[0])
		{
				$scope.retosArrayFab = angular.copy($scope.retosArrayTipo);
		}
		else
		{
			$.each($scope.retosArrayTipo,function(index,value){
				if($scope.filtro.fabricante[String(value.fabId)])
				{
					$scope.retosArrayFab.push(value);
				}
			});
		}

		//Generar Filtro de cumplido o no cumplido

		$scope.retosArrayHistory = [];
		if($scope.filtro.historial.cumplido)
		{
			$.each($scope.retosArrayFab,function(index,value){
				if(value.aplicados > 0)
				{
					$scope.retosArrayHistory.push(value);
				}
			});
		}
		if($scope.filtro.historial.noCumplido)
		{
			$.each($scope.retosArrayFab,function(index,value){
				if(value.aplicados == 0)
				{
					$scope.retosArrayHistory.push(value);
				}
			});
		}
		if(!$scope.filtro.historial.noCumplido && !$scope.filtro.historial.cumplido)
		{
			$scope.retosArrayHistory = angular.copy($scope.retosArrayFab);
		}

		//Ordenar por Recompensa o vigencia
		if($scope.filtro.ordenReto === "recompensa"){
			$scope.retosArrayHistory.sort(function(a,b) {return (parseFloat(a.montoPremio) < parseFloat(b.montoPremio)) ? 1 : ((parseFloat(b.montoPremio) < parseFloat(a.montoPremio)) ? -1 : 0);} );
		}
		if($scope.filtro.ordenReto === "vigencia"){
			$scope.retosArrayHistory.sort(function(a,b) {return (a.fechaFin > b.fechaFin) ? 1 : ((b.fechaFin > a.fechaFin) ? -1 : 0);} );
		}
		$scope.retosArray=angular.copy($scope.retosArrayHistory);
		if (!$scope.$$phase) $scope.$apply();

		$('#modal-filtroRetos').modal('hide');
    };

  $scope.showImgMuestra = function(url,rechazo=""){
	console.log("url imagen",url);
    $("#src-img").attr("src",url);
	$scope.textRechazo = rechazo;
    $('#modal-bigImg-reto').modal('show');
  }


    $scope.showVidMuestra = function(url){
      console.log("urslss",url);
        $scope.bigVid = $scope.trustAsSrc(url);
        console.log("urslss",$scope.bigVid);

        if (!$scope.$$phase) $scope.$apply();
        $('#modal-bigVid-reto').modal('show');
    }
  $scope.showDetail = function(idReto, retos){
    //Validar que el atributo json venga lleno
    $scope.detalleGrupo = false;
    console.log("retos param",retos);
    if (typeof retos != 'object') {
      retos =  angular.fromJson(retos.replace(/(\r\n|\n|\r)/gm,""));

    }
    var dateObject = new Date(Date.parse(retos.fechaFin));
    $scope.vigenciaReto = getFechaFormatoStr(retos.fechaFin);
    $scope.descripcionReto = retos.descripcion;
    $scope.extrasArray = retos.extras;
    $scope.terminosReto = retos.terminos;
    console.log("retos param",$scope.terminosReto);

    if (!$scope.$$phase) $scope.$apply();


      $("#modal-detalle-reto").modal("show");


    console.log("retos param",retos);
    if(retos){
      if (typeof retos != 'object') {
        retos =  angular.fromJson(retos.replace(/(\r\n|\n|\r)/gm,""));
      }      
    }

  }


  $scope.showDetailGrupo = function(idReto, retos,t){
    //Validar que el atributo json venga lleno
    $scope.detalleGrupo = true;

    console.log("this",typeof t);
    console.log("this",t);

    if (typeof retos != 'object') {
      try{
        retos =  angular.fromJson(retos);
      }catch(e){
        retos=$("#detalleReto"+idReto).data("retos");
        console.log("retos param",retos);
      }


    }
    var dateObject = new Date(Date.parse(retos.fechaFin));
    $scope.vigenciaReto = getFechaFormatoStr(retos.fechaFin);
    $scope.descripcionReto = retos.descripcionGrupo;
    $scope.extrasArray = [];
    if(typeof retos.extrasGrupo!="undefined"||retos.extrasGrupo!=null){
      $scope.extrasArray = retos.extrasGrupo;
    }

    $scope.terminosReto = retos.terminosGrupo;
    console.log("retos param",$scope.terminosGrupo);

    if (!$scope.$$phase) $scope.$apply();



      $("#modal-detalle-reto").modal("show");

    console.log("retos param",retos);
    if(retos){
      if (typeof retos != 'object') {
        retos =  angular.fromJson(retos.replace(/(\r\n|\n|\r)/gm,""));
      }      
    }

  }

  $scope.agregarValidacion=function(validacion){
    for(var i=0;i<$scope.retosArray.length;i++){
      if($scope.retosArray[i].idReto==validacion.idReto){
        if(typeof $scope.retosArray[i].avance=="undefined"||$scope.retosArray[i].avance==null){
          $scope.retosArray[i].avance=[];
        }
        $scope.retosArray[i].avance.push(validacion);
      }
    }
    $scope.$apply();
  };

	$scope.trustAsHtml = function(html) {
		newHtml = $sce.trustAsHtml(html);
		return newHtml;
    }

    $scope.trustAsSrc = function(src) {
  		newSrc = $sce.trustAsResourceUrl(src);
  		return newSrc;
      }

  /**
  * Funcion para devolver la descripcion del tipo de reto.
  * @author oreyes
  * @since 28/08/2017
  */
  $scope.tipoRetoDescripcion = function (tipoReto)
  {
    var descripcionReto = "";

    switch (tipoReto) {
      case 1:
        descripcionReto = "RETO COMPRA";
        break;
        case 2:
          descripcionReto = "RETO EJECUCION";
          break;
          case 3:
            descripcionReto = "RETO VENTA";
            break;
      default:
        descripcionReto = "";
        break;
    }
    return descripcionReto;
  };

  $scope.sendValidationWithImage = function(){
    $( ".loading_retos_text" ).html( "Subiendo Imagen..." );
    $('#modalLoadingRetos').modal('show');
    var src = $("#img-to-send").attr("src");

    if(src==""){
       toast("Imagen vacia",2000);
      return;
    }

    var cantidad=$('#cantidadValidacion').val();
    if (cantidad== "") {
       toast("Campos Invalidos",2000);
      return;
    }

    $('#modal-validarVenta').modal('hide');
    $('#toastConfirmarEnviarValidacion').fadeIn();

     $scope.s3UploadImagenReto(src,function(data){
       $('#toastConfirmarEnviarValidacion').fadeOut();
       $scope.enviarValidacion(data);
     },function(err){
      console.log("eerror",err);
      $scope.messageShow("<strong>¡Alerta!</strong> "+err);
    })
  }
   $scope.s3UploadImagenReto = function(file,success,error,folder){
    try{
      AWS.config.update({ accessKeyId: s3Config.accessKeyId, secretAccessKey: s3Config.secretAccessKey });
      var bucket = new AWS.S3({ params: { Bucket: s3ImagePath.retosPath } });

      if(typeof folder=="undefined"||folder==null){
        folder="";
      }
      //TODO podria ser path dinamico
      var path="retos/"+folder+idTienda+"_"+Date.now().toString();//+"_"+fileName;
      var byteCharacters = atob(file.replace(/^data:image\/\w+;base64,/, ""));
      var byteNumbers = new Array(byteCharacters.length);
      for (var i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      var byteArray = new Uint8Array(byteNumbers);
      var blob = new Blob([byteArray], {type: 'image/jpeg'});
      var params = {
        Key: path,
        ContentType: 'image/jpeg',//file.type,
        Body: blob,
        ServerSideEncryption: 'AES256',
        ACL:'public-read'
      };

      bucket.putObject(params, function(err, data) {
        if(err) {
              error(err);
              $scope.messageShow("<strong>¡Alerta!</strong> "+err);

        }else {
              success(s3Config.urlRetos+s3ImagePath.retosPath+"/"+path);
        }
      }).on('httpUploadProgress',function(progress) {
        console.log(Math.round(progress.loaded / progress.total * 100) + '% done');
          });
    }catch(err){
      $scope.messageShow("<strong>¡Alerta!</strong> "+err);

      error(err);
    }
  }

   $scope.enviarValidacion = function(url){

    var idReto = $('#modal-validarVenta').data('idReto');
     var tipoReto = $('#modal-validarVenta').data('tipoReto');
     var validacionManual=$('#modal-validarVenta').data('validacionManual');
     var idContainerData =   $('#modal-validarVenta').data('dataReturn');
     var dataReto = $(".headerTarjetaInternos:visible").data("retoinfo");

     if(typeof dataReto=="undefined"){
      dataReto =$("#reto"+idReto).data("retoinfo");
     }

    var cantidad=$('#cantidadValidacion').val();
    var URLfoto = url
     if ( cantidad== "") {
         toast("Campos Invalidos",2000);
           $('#modal-validarVenta').modal('show');

     }else{       
       $('#checkSection'+idReto).empty();
       console.log("data validacion vigencia",dataReto);


        var objectValidacion = {};
        objectValidacion.idReto = idReto;
        objectValidacion.tiendaId = parseInt(idTienda,10);
        objectValidacion.fecha =  getTimeStamp();
        objectValidacion.movilId = parseInt(infoService.idUsuarioOrigen);
        objectValidacion.tipoReto =  parseInt(tipoReto,10);
       //  objectValidacion.numVendedor = idVendedor;
       //  objectValidacion.numFactura = noFactura;
        objectValidacion.imagen = URLfoto;
        if(tipoReto==1 && (typeof validacionManual!="undefined" && validacionManual==false)){
          objectValidacion.estatus = 4;
        }else{
          objectValidacion.estatus = 1;
        }
        objectValidacion.cantidad = parseInt(cantidad);

        if (typeof dataReto != 'undefined' && typeof dataReto.fechaFin != 'undefined') {
          objectValidacion.vigencia = dataReto.fechaFin;
        }else{
          objectValidacion.vigencia = 0;

        }
        if (typeof dataReto != 'undefined' && typeof dataReto.afiliacion != 'undefined') {
          objectValidacion.afiliacion = dataReto.afiliacion;
        }else {
          objectValidacion.afiliacion = 0;
        }


       // objectValidacion.prodId=$("#retoCompra-"+idReto).data("prodid");



        console.log("objectValidacion",objectValidacion);
        console.log("dataReto",dataReto);
      //  angular.element(document.getElementById("general-retos")).scope().agregarValidacion(objectValidacion);

        var insertNewValidation = {};
        var newPostKey = firebase.database().ref().child('avanceRetoTienda').push().key;
        insertNewValidation["/avanceRetoTienda/"+idTienda+"/"+newPostKey] = objectValidacion;
        firebase.database().ref().update(insertNewValidation);
        console.log("AVANCE ",angular.element(document.getElementById("reto"+objectValidacion.idReto)).scope().retosInternos.avance);
        if (typeof angular.element(document.getElementById("reto"+objectValidacion.idReto)).scope().retosInternos.avance == 'undefined') {
        console.log("AVANCE ","YES");
        angular.element(document.getElementById("reto"+objectValidacion.idReto)).scope().retosInternos.avance = [];
        angular.element(document.getElementById("reto"+objectValidacion.idReto)).scope().retosInternos.avance.push(objectValidacion);
      }else{
        console.log("AVANCE ","NO");
        angular.element(document.getElementById("reto"+objectValidacion.idReto)).scope().retosInternos.avance.push(objectValidacion);
      }


        $scope.$apply();

       //enviar informacion
       var incrementAccept = firebase.database().ref("Tiendas/"+idTienda+"/retos/"+idReto+"/status");
         incrementAccept.transaction(function(currentRank) {
         return 2;
       });////////////TODO///////////

       $scope.allRetosArray.forEach(function(item){
         if (item.idReto == objectValidacion.idReto) {
           if (item.avance != undefined) {
             item.avance.push(objectValidacion);
             $scope.$apply();
           }else {
             item.avance = [];
             item.avance.push(objectValidacion);
             $scope.$apply();
           }
         }
       });
     }
     $('#modalLoadingRetos').modal('hide');
     $( ".loading_retos_text" ).html( "Actualizando Información" );
    //TODO la foto al s3 y obtener su url
  }

  $scope.showRetoInterno =  function(object){

    console.log("reto interno",object);
    $scope.retosInternos = object;

    console.log("idREto1",$("#display"+$scope.retosInternos.grupoReto).data("idreto"));
    console.log("idREto1", object.idReto );
    $(".tarjeta-reto-muestra").removeClass("opacity-selection");
    if ($("#display"+$scope.retosInternos.grupoReto).is(":visible") && $("#display"+$scope.retosInternos.grupoReto).data("idreto") == object.idReto ) {
      $(".detalle-retos-grupo-container").css("display","none")
      $("#opacity"+object.idReto).removeClass("opacity-selection");

    }else{
      $(".detalle-retos-grupo-container").css("display","none")
      $("#display"+$scope.retosInternos.grupoReto).css("display","block");
      $("#opacity"+object.idReto).addClass("opacity-selection");
    }
    $("#display"+$scope.retosInternos.grupoReto).data("idreto",object.idReto );


      var montoPremio = parseInt(  $scope.retosInternos.montoPremio,10 );
      //montoPremio = Math.round(montoPremio * 100) / 100;
      $scope.retosInternos.montoPremio = montoPremio;//(montoPremio).toFixed(0);
      if ($scope.retosInternos.oferId > 0){console.log("monto oferid > 0");}else{ console.log("monto oferid == 0")};
      if ($scope.retosInternos.oferId > 0){
        $scope.retosInternos.porcentajeAvance = parseInt($scope.retosInternos.aplicados*100/$scope.retosInternos.maxAplicar);
        if (  $scope.retosInternos.porcentajeAvance > 100) {
            $scope.retosInternos.porcentajeAvance = 100;
        }
      }else{
        $scope.retosInternos.porcentajeAvance = parseInt($scope.retosInternos.cantidadAvance*100/$scope.retosInternos.objetivo);
        if (  $scope.retosInternos.porcentajeAvance> 100) {
            $scope.retosInternos.porcentajeAvance = 100;
        }
      }
        $scope.retosInternos.hasGanado =  parseInt(parseFloat($scope.retosInternos.aplicados * parseFloat($scope.retosInternos.montoPremio)));
        $scope.retosInternos.porcentajeFaltante = 100-$scope.retosInternos.porcentajeAvance ;
       //Validaciónes para Reto de Ejecución de Dos Fases
      var ejecucionDosFases = false;
      if($scope.retosInternos.tipoReto == 2 && $scope.retosInternos.cantidadDias > 0){
         ejecucionDosFases = true;
           $scope.retosInternos.displayFase1 = true;
           $scope.retosInternos.displayFase1success = false;
           $scope.retosInternos.displayFase2 = false;
           $scope.retosInternos.displayFase2success = false;

        if($scope.retosInternos.inicioReto){
            $scope.retosInternos.displayFase1 = false;
            $scope.retosInternos.displayFase1success = true;
           var res =   $scope.retosInternos.inicioReto.split("-");
           var diaInicio = new Date(res[0],(res[1]-1),res[2]);
           var hoy = new Date();
           var dif = hoy.setTime(hoy.getTime() - diaInicio.getTime());
           dif=hoy.getDate();
             $scope.retosInternos.diaActual=dif;
           if($scope.retosInternos.diaActual ==   $scope.retosInternos.cantidadDias){
                  $scope.retosInternos.displayFase2 = true;
           }
           if($scope.retosInternos.status!=1 && $scope.retosInternos.diaActual >= $scope.retosInternos.cantidadDias){
              $scope.retosInternos.porcentajeAvance=100;
              $scope.retosInternos.diaActual=$scope.retosInternos.cantidadDias;
              $scope.retosInternos.displayFase2=false;
              $scope.retosInternos.displayFase2success=true;
           }else{
               if($scope.retosInternos.diaActual <= $scope.retosInternos.cantidadDias){
                  $scope.retosInternos.porcentajeAvance=(100*reto.diaActual)/$scope.retosInternos.cantidadDias;
                  $scope.retosInternos.cantidadAvance=$scope.retosInternos.diaActual;
               }else{
                $scope.retosInternos.porcentajeAvance=100;
                $scope.retosInternos.diaActual=$scope.retosInternos.cantidadDias;
                $scope.retosInternos.cantidadAvance=$scope.retosInternos.cantidadDias;
               }
           }
        }
       }

      $scope.retosInternos.ejecucionDosFases = ejecucionDosFases;

    if ($scope.retosInternos.tipoReto == 1 || $scope.retosInternos.tipoReto == 2 ) {
      firebase.database().ref("avanceRetoTienda/"+idTienda+"/").orderByChild("idReto").equalTo($scope.retosInternos.idReto+"").once("value",function(snaps){
        if (snaps.val() != null) {
          var objectAvances =  Object.keys(snaps.val());
            var avanceArr = [];
            objectAvances.forEach(function(itemAvance, index){
              //var avanceArr = [];
              var avanceFB = angular.copy(snaps.child(itemAvance).val());
              if (avanceFB.tiendaId == infoService.idTienda) {
                avanceArr.push(avanceFB);
                $scope.retosInternos.avance = angular.copy(avanceArr);
                if (!$scope.$$phase) $scope.$apply();
              }

          });
        }
      });
    }



    if ($scope.retosInternos.status == 3) {
      firebase.database().ref("moviminetosBolsa").orderByChild("retoId").equalTo($scope.retosInternos.idReto+"").once("value",function(snaps){
        if (snaps.val() != null) {
          var objectAvances =  Object.keys(snaps.val());
            var movBolsa = [];
            objectAvances.forEach(function(itemAvance, index){
              var avanceFB = angular.copy(snaps.child(itemAvance).val());
              avanceFB.fecha  = avanceFB.fecha.split(" ")[0];
              firebase.database().ref("Tiendas/"+idTienda+"/bolsaFabricante/"+avanceFB.fabId).once("value",function(snapsf){
                if (snapsf.val() != null) {
                  console.log(snapsf.val());
                  console.log(snapsf.val().logoFab);
                  avanceFB.logoFab = snapsf.val().logoFab;
                  movBolsa.push(avanceFB);
                  $scope.retosInternos.movimientosBolsa = angular.copy(movBolsa);
                  if (!$scope.$$phase) $scope.$apply();
                }

              });
          });
        }
      });
    }

    if($scope.auxFabricantes.indexOf($scope.retosInternos.fabId)==-1){
      $scope.auxFabricantes.push($scope.retosInternos.fabId);
    }
      if (!$scope.$$phase) $scope.$apply();
  }


});

function today(){
  var today = new Date();
  var dd = today.getDate();
  if (dd <10 ) {
    dd = "0"+10;
  }
  var mm = today.getMonth()+1;
  if(mm < 10){
    mm = "0"+mm;
  }
  var yyyy = today.getFullYear();
  var date = yyyy+"-"+mm+"-"+dd;
  return date;
}





 function modalUsarPuntos(puntos, idFb){
   if(puntos==0){
     toast("Monto mayor al permitido",2000);
     return;
   }


   cleanModalsReto();

     $('#modal-usarPuntos').modal('show');
     $('#montoCanje').val(puntos);
     $('#montoCanje').data("puntos",puntos);
     $('#montoCanje').data("fabId",idFb);
 }

 function url2Base64(id,url, callback){
   window.resolveLocalFileSystemURL(url,function(fileEntry){
     fileEntry.file(function(file){
       var F=new FileReader();
       F.onload=function(f){
         $(id).attr("src",f.target.result);
         if(callback)
          callback();
       };
       F.readAsDataURL(file);
     });
   });
 }
 function getFechaFormatoStr(str) {
   var strArray = str.split('-');
   str = strArray[0]+"-"+strArray[1]+"-"+('0' + strArray[2]);
   var monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
   var dayNames = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
   var dateFormatted = new Date(str);
   var dateString =   dateFormatted.getDate() + " de " + monthNames[dateFormatted.getMonth()] + " del " + dateFormatted.getFullYear();
   return dateString;
 }


 function goHome(){
    window.location.href="#/home"
 }






/*
jquery-Javascrio Functions

// */
