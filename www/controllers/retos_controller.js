
 console.log("retos_controller.js");
var htmlTarjetaOriginal = "";
  var htmlTarjetaOriginalAvance = "";
  var htmlTarjetaOriginalFabricante = "";
  var htmlTarjetaOriginalFabricanteVM = "";
  var htmlTarjetaOriginalVenta = "";
  var htmlTarjetaOriginalEjecucion = "";
   $.get("includes/retos/tarjetaReto.html",function(original){
   htmlTarjetaOriginal = original.trim();
 });
 $.get("includes/retos/retoAvance.html",function(original){
   htmlTarjetaOriginalAvance = original.trim();
 });
 $.get("includes/retos/retoVenta.html",function(original){
   htmlTarjetaOriginalVenta = original.trim();
 });
 $.get("includes/retos/retoEjecucion.html",function(original){
   htmlTarjetaOriginalEjecucion = original.trim();
 });
 $.get("includes/retos/retoFabricante.html",function(original){
  htmlTarjetaOriginalFabricante = original.trim();
 });
 $.get("includes/retos/retoFabricanteVM.html",function(original){
  htmlTarjetaOriginalFabricanteVM = original.trim();
 });


app.controller('retosController', function($scope, $location, $rootScope){

  $rootScope.direccion = "/retos";
  $rootScope.$apply();

  $rootScope.backHeader=function(){
		window.location = "#home";
	}



  document.addEventListener("deviceready", retosReady, false);

  function newHeight(){
    var dev_height = window.innerHeight;
    var parent_container_height = dev_height - 30;
    $("#div-retos").height(parent_container_height);
    //var header=$("#div-retos div:first-child").height();
    var footer=$("#div-tabRetos").height();
    var container=parent_container_height-footer-20;
    $(".div-tabReto").height(container);
  }

  function retosReady(){

      newHeight();
      setTimeout(newHeight,2000);


      $("#ex8").slider({
      	tooltip: 'always'
      });

      //$("#buscarReto input").keyup(buscarReto);

      if(!$rootScope.networkStatusConnection){
        toast("Verifique su conexión a internet",2000);
        return;
      }
        getRetosVigentes();


    $(".tabRetos").click(function(){
      $(".tabRetos").removeClass("activo");
      $(this).addClass("activo");

      $(".div-tabReto").hide();
      var mostrar=$(this).data("mostrar");
      $("#"+mostrar).show();

      $(".descripcionReto").hide();
      $(".modal.in").modal("hide");
      $(".toast:visible").fadeOut();

      $("#buscarReto input").val("");
      $rootScope.buscarReto();

      $(".detalleRetoFabicante").hide();

    });

    $(".filtroReto").click(function(){
      $(".filtroReto").removeClass("filtroRetoActivo");
      $(this).addClass("filtroRetoActivo");
      $("#filtroXreto .dropdown-toggle").dropdown('toggle');

      var tipo=$(this).data("tipo");
      console.log("tipo",tipo);
      if(tipo==0){
        $(".tarjetaReto").show();

        $(".retoAvance").show();

        $(".retoFabricante").show();
      }else{
        $(".tarjetaReto").hide();
        $(".tarjetaReto.retoTipo-"+tipo).show();

        $(".retoAvance").hide();
        $(".retoAvance.retoTipo-"+tipo).show();

        $(".retoFabricante").show();
        $(".detalleRetoFabicante").show();
        $(".retoFabricante").each(function(){
          if($(this).find(".retoAvance:visible").length==0){
            $(this).hide();
          }else{
            $(this).show();
          }
        });
      }
    });
  }



  $rootScope.habilitarBusqueda=function(){
    $("#buscarReto span").hide();
    $("#buscarReto input").show();
  }
  $rootScope.buscarReto=function(){

        console.log("#buscarReto input change");

        var busqueda=$("#buscarReto input").val();
        //TODO obtener SKUS existentes en el arreglo

        console.log("busqueda",busqueda);

        if(busqueda==""){
          $(".tarjetaReto").show();
          $(".retoAvance").show();
          $(".retoFabricante").show();
          return;
        }

        $(".retoFabricante").show();
        $(".detalleRetoFabicante").show();

        //Ocultar
        $(".tarjetaReto").hide();
        $(".retoAvance").hide();


        var arrayColumns=["codigoBarras"];
        var condition=" upper(codigoBarras) LIKE upper('%"+busqueda+"%') OR upper(nombre) LIKE upper('%"+busqueda+"%') OR upper(descripcion) LIKE upper('%"+busqueda+"%') ";
        var arrayData=[];
        var functionSuccess=function(tx,rs){

          console.log("rs",rs);

          if(rs.rows.length>0){

            for (var i = 0; i < rs.rows.length; i++) {

              //REGEX
              var patron=new RegExp(rs.rows.item(i).codigoBarras);

              //Mostrar
              $(".tarjetaReto").each(function(){
                //if($(this).data("sku")==rs.rows.item(i).codigoBarras){
                if(patron.test($(this).data("sku"))){
                  $(this).show();
                }
              });

              $(".retoAvance").each(function(){
                //if($(this).data("sku")==rs.rows.item(i).codigoBarras){
                if(patron.test($(this).data("sku"))){
                  $(this).show();
                }
              });

            }

            $(".retoFabricante").each(function(){
              if($(this).find(".retoAvance:visible").length==0){
                $(this).hide();
              }else{
                $(this).show();
              }
            });
          }
        };
        var functionError=function(){
            console.log("error");
        };
        dbSql.selectRows("tb_inventario", arrayColumns, condition, arrayData, functionSuccess, functionError);
  }


$rootScope.buscarScan=function(){
  $("#buscarReto input").val("");
  cordova.plugins.diagnostic.requestCameraAuthorization(function(status){
    picker.show(function(a){
      var scancode = a.newlyRecognizedCodes[0].data;
      $("#buscarReto input").val(scancode);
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
                              $("#buscarReto input").val(scancode);
                              $rootScope.buscarReto();
                         },
                         function (error) {
                              $scope.errorShow(" <strong>¡Ups!</strong> No fue posible leer el código de barras.");
                         }
                    );
                    });
    picker.startScanning();
  }, function(){
      $scope.messageShow("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > AppD00 > Permisos.");
  });
}

});


function getRetosVigentes(){
  console.log("pide retos vigentes");
  console.log(today());
  var calcToday = today();
  firebase.database().ref("Tiendas/"+idTienda+"/retos").orderByChild('fechaFin').startAt(calcToday).once("value",function(snapshot){
    console.log("pide Do retos");
    doRetos(snapshot);
 });
}

function insertMyCard(arrRetoAvance){
  console.log("reto avance",arrRetoAvance);
  $('#misRetos-retos').empty();
  firebase.database().ref("Tiendas/"+idTienda+"/bolsaFabricante").once("value",function(snapshot){
     var keys = Object.keys(snapshot.val());
     for (var i = 0; i < keys.length; i++) {
      console.log("insertMyCard i",i);
       var objectReto = snapshot.child(keys[i]).val();
       objectReto.id = keys[i];
       var html = htmlTarjetaOriginalFabricante+"";
       if(objectReto.id==1000){
        var html = htmlTarjetaOriginalFabricanteVM+"";
       }
       objectReto.retos="";
       for(var j=0;j<arrRetoAvance.length;j++){
          console.log("insertMyCard j",j);
         var objectRetoAvance=arrRetoAvance[j];
         console.log("insertMyCard ==",objectReto.id+" == "+objectRetoAvance.fabId);

         if(objectReto.id==objectRetoAvance.fabId){
           console.log("retooooo",objectRetoAvance.id);
            var refs = firebase.database().ref("avanceReto");
            refs.equalTo(objectRetoAvance.id+"").on("value", function(snapshot) {
             //refs.orderByChild("idReto").equalTo(objectRetoAvance.id+"").on("value", function(snapshot) {
             console.log("tiene cosas",snapshot.val());
              if (typeof snapshot.val() != 'undefined' && snapshot.val() != null ) {
                console.log("tiene cosas",snapshot.val());
                var keysAvances = Object.keys(snapshot.val());
                console.log("abottst ",objectRetoAvance.id);
                keysAvances.forEach(function(item){
                // /  console.log("keyyss ",keysAvances);
                  var rAvanceObject = snapshot.child(item).val();
                  if (typeof rAvanceObject.estatus != 'undefined' && rAvanceObject.estatus != null ) {
                    console.log("itemss validar ", snapshot.child(item).val());
                    var checkSection = document.getElementById("checkSection"+rAvanceObject.idReto);
                    var itemValChecked = document.createElement("div");

                    var divSection =  document.createElement("div");
                    divSection.setAttribute("class","itemVal");
                    divSection.setAttribute("id","itemVal"+parseInt(document.getElementById("checkSection"+rAvanceObject.idReto).childElementCount)+1);

                        var pNumber = document.createElement("p");
                        pNumber.setAttribute("class","number-check");
                        pNumber.innerHTML = parseInt(document.getElementById("checkSection"+rAvanceObject.idReto).childElementCount)+1;
                        var pName = document.createElement("p");
                        pName.setAttribute("class","name-check");
                        var imgStatus = document.createElement("img");
                        imgStatus.setAttribute("class","img-status");

                        if(rAvanceObject.estatus == 1){
                          pName.setAttribute("style","color:orange;");
                          imgStatus.setAttribute("src","img/logo_en_espera_fondo.png");
                          pName.innerHTML = "Validando";

                        }else if(rAvanceObject.estatus == 2){
                          pName.setAttribute("style","color:green;");
                          imgStatus.setAttribute("src","img/logo_ok_fondo.png");
                          pName.innerHTML = "Aceptado";

                        }else if(rAvanceObject.estatus == 3){
                          pName.setAttribute("style","color:red;");
                          pName.innerHTML = "Rechazado";
                        }


                        var imgChek = document.createElement("img");
                        imgChek.setAttribute("src",rAvanceObject.imagen );
                        imgChek.setAttribute("class","imagen-check" );
                        imgChek.setAttribute("onClick","modalImg('"+rAvanceObject.imagen+"')");
                        imgStatus.setAttribute("onClick","modalImg('"+rAvanceObject.imagen+"')");



                         var genSeparator = document.createElement("hr");
                        genSeparator.setAttribute("class","hr-to-separate");

                        var div1 = document.createElement("div");
                        div1.setAttribute("class","col-xs-2");
                        var div2 = document.createElement("div");
                        div2.setAttribute("class","col-xs-7");

                        var div3 = document.createElement("div");
                        div3.setAttribute("class","col-xs-3");

                        div1.appendChild(pNumber);
                        div2.appendChild(pName);
                        div3.appendChild(imgChek);
                        div3.appendChild(imgStatus);
                        divSection.appendChild(genSeparator);

                        divSection.appendChild(div1);
                        divSection.appendChild(div2);
                        divSection.appendChild(div3);
                        checkSection.appendChild(divSection);

                  }
                });

              }
            });


           //TODO FOR DE N AVNACES
           var htmlAvances = "";
           if(objectRetoAvance.tipoReto==1){
            htmlAvances =htmlTarjetaOriginalAvance+"";
            console.log("objeto avance",objectRetoAvance);
            if(objectRetoAvance.tipoMedida == 2){
              objectRetoAvance.displayProgressbarType2 = "block";
              objectRetoAvance.displayComprobarType2= "none";
              if(objectRetoAvance.aplicados >= objectRetoAvance.maxAplicar || objectRetoAvance.status==3){

                objectRetoAvance.type2Info = "none";
                objectRetoAvance.displayProgressbarType2 ="none"
              }else{
                objectRetoAvance.type2Info = "block";
                objectRetoAvance.displayProgressbarType2 ="block"


              }
              console.log("objectRetoAvance.type2Info",objectRetoAvance.type2Info);
             }//else{
            //   objectRetoAvance.displayProgressbarType2 = "block"
            //   objectRetoAvance.displayComprobarType2= "none";
            //   objectRetoAvance.type2Info = "none"
            // }



            if(objectRetoAvance.status==3){
              objectRetoAvance.displayProgressbar="none";
              objectRetoAvance.displayPhoto="none";
              objectRetoAvance.displaySuccess="block";
            }else if(objectRetoAvance.status==2){
              objectRetoAvance.displayProgressbar="block";
              objectRetoAvance.displayPhoto="none";
              objectRetoAvance.displaySuccess="none";
            }else{
              objectRetoAvance.displayProgressbar="none";
              objectRetoAvance.displayPhoto="block";
              objectRetoAvance.displaySuccess="none";
            }

            if(objectRetoAvance.aplicados >= objectRetoAvance.maxAplicar || objectRetoAvance.status==3){

                objectRetoAvance.type2Info = "none";
                objectRetoAvance.displayProgressbarType2 ="none";
                objectRetoAvance.displaySuccess="block";
            }//TODO CHECAR

          }else if(objectRetoAvance.tipoReto==2){
            htmlAvances =htmlTarjetaOriginalEjecucion+"";

            if(objectRetoAvance.status==3){
              objectRetoAvance.displayProgressbar="none";
              objectRetoAvance.displayPhoto="none";
              objectRetoAvance.displaySuccess="block";
            }else if(objectRetoAvance.status==2){
              objectRetoAvance.displayProgressbar="block";
              objectRetoAvance.displayPhoto="none";
              objectRetoAvance.displaySuccess="none";
            }else{
              objectRetoAvance.displaySuccess="none";
              objectRetoAvance.displayProgressbar="none";
              if(objectRetoAvance.intentos==0){
                objectRetoAvance.displayPhoto="none";
              }else{
                objectRetoAvance.displayPhoto="block";
              }

            }

          }else{
            htmlAvances =htmlTarjetaOriginalVenta+"";
            if(objectRetoAvance.status==3){
              objectRetoAvance.displayProgressbar="none";
              objectRetoAvance.displayPhoto="none";
              objectRetoAvance.displaySuccess="block";
            }else{
              objectRetoAvance.displayProgressbar="block";
              objectRetoAvance.displayPhoto="none";
              objectRetoAvance.displaySuccess="none";
            }
          }

          //Cambios de DANO RETO EJECUCION - INICIO
          if(objectRetoAvance.cantidadDias != 0 && objectRetoAvance.cantidadDias){
              objectRetoAvance.displayProgressbarDias="block";
              objectRetoAvance.displaytotalReto="none";
              objectRetoAvance.displayPhoto="none";
              objectRetoAvance.totalProgress=0;
              objectRetoAvance.diaActual=0;
              objectRetoAvance.displayFase1="block";
              objectRetoAvance.displayFase1success="none";
              objectRetoAvance.displayFase2success="none";
              objectRetoAvance.displayFase2="none";
              objectRetoAvance.displayFase2disabled="block";
          } else {
             objectRetoAvance.displayProgressbarDias="none";
             objectRetoAvance.displaytotalReto="block";
          }

          if(objectRetoAvance.inicioReto){
            //Días totales
            var res = objectRetoAvance.inicioReto.split("-");
            var diaInicio = new Date(res[0],(res[1]-1),res[2]);
            var hoy = new Date();
            var dif = hoy.setTime(hoy.getTime() - diaInicio.getTime());
            dif=hoy.getDate();
             objectRetoAvance.diaActual=dif;
            objectRetoAvance.displayFase1="none";
            objectRetoAvance.displayFase1success="block";
            if(objectRetoAvance.diaActual == objectRetoAvance.cantidadDias){
               objectRetoAvance.displayFase2="block";
              objectRetoAvance.displayFase2disabled="none";
            }
            if(objectRetoAvance.status!=1 && objectRetoAvance.diaActual >= objectRetoAvance.cantidadDias){
              objectRetoAvance.totalProgress=100;
              objectRetoAvance.diaActual=objectRetoAvance.cantidadDias;
              objectRetoAvance.displayFase2="none";
              objectRetoAvance.displayFase2success="block";
               objectRetoAvance.displayFase2disabled="none";
            } else{
              objectRetoAvance.totalProgress=(100*objectRetoAvance.diaActual)/objectRetoAvance.cantidadDias;
            }
          }
          //CAMBIOS DE DANO RETO EJECUCION - FIN

          console.log("objectRetoAvance",objectRetoAvance);
            objectRetoAvance.totalAvanceF2 ="$"+objectRetoAvance.cantidadAvance;
            if (objectRetoAvance.tipoMedida==1) {
              objectRetoAvance.totalAvanceF2 = objectRetoAvance.cantidadAvance;
                objectRetoAvance.objetivoFront =  objectRetoAvance.objetivo;
                objectRetoAvance.objetivoDesc = "productos";
            }else{
              objectRetoAvance.objetivoFront =  "$"+objectRetoAvance.objetivo;
              objectRetoAvance.objetivoDesc = "en productos";

            }

            if (objectRetoAvance.oferId != 0) {
                 objectRetoAvance.nDm=objectRetoAvance.cantidadAvance+" DE "+objectRetoAvance.maxAplicar;
            }else{
              objectRetoAvance.nDm=objectRetoAvance.cantidadAvance+" DE "+objectRetoAvance.objetivo;
            }

            objectRetoAvance.porcentajeAvance=parseInt(objectRetoAvance.cantidadAvance*100/objectRetoAvance.objetivo);
            objectRetoAvance.porcentajeFaltante = 100 -objectRetoAvance.porcentajeAvance;

            //objectRetoAvance.montoPremio = objFix.toFixed(2);
            objectRetoAvance.total=objectRetoAvance.montoPremio*objectRetoAvance.aplicados;
            if (parseInt(objectRetoAvance.total) > 0) {
              objectRetoAvance.displayGanado = "block";
            }else{
              objectRetoAvance.displayGanado = "none";
            }

            console.log("objectRetoAvance",objectRetoAvance);
           var keysAvances=Object.keys(objectRetoAvance);
           for(var k=0;k<keysAvances.length;k++){
              var regExp=new RegExp("{"+keysAvances[k]+"}","g");
              htmlAvances=htmlAvances.replace(regExp,objectRetoAvance[keysAvances[k]]);
           }
           objectReto.retos+=htmlAvances;
           //TODO TERMINA FOR
         }
        }

        //MENSAJE COMPARTIR
        objectReto.mensajeCompartir="Con retos EyPago y "+objectReto.nombre+" tengo un saldo de $"+objectReto.saldo;

        if(objectReto.id==1000){
          objectReto.saldo=parseFloat(infoService.saldoBE).toFixed(2);
        }

        var keysReto=Object.keys(objectReto);
        for(var l=0;l<keysReto.length;l++){
          var regExp=new RegExp("{"+keysReto[l]+"}","g");
          html=html.replace(regExp,objectReto[keysReto[l]]);
       /*$.each(objectReto,function(key,value){
         console.log(key);
         var regExp=new RegExp("{"+key+"}","g");
         html=html.replace(regExp,value);
        });*/
        }
       $('#misRetos-retos').append(html);
     }

     $(".filtroStatus").unbind();
     $(".filtroStatus").click(function(){
      $(this).parent().children("li").removeClass("filtroStatusActivo");
      $(this).addClass("filtroStatusActivo");

      var s=$(this).data("status");
      var p=$(this).closest("div.detalleRetoFabicante");

      var c=p.children(".retoAvance");
      c.each(function(){
        if(s==0){
          $(this).show();
        }else if($(this).data("status")==s){
          $(this).show();
        }else{
          $(this).hide();
        }
      });
    });
 });
}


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

  var objectMyCards;
  function doRetos(objectRetos){
      console.log("objectRetos",objectRetos);
      if(typeof objectRetos.val()=="undefined"||objectRetos.val()==null){
        return;
      }

       var keys = Object.keys(objectRetos.val());
       var objectToSortIn = [];
       objectMyCards= [];
       for (var i = 0; i < keys.length; i++) {
         var reto = objectRetos.child(keys[i]).val();

         if(new Date(reto.fechaInicio)>new Date()||new Date(reto.fechaFin)<new Date()){
          continue;
         }

             reto.id = keys[i];
             reto.vigencia = reto.fechaFin.split(" ")[0];


             var jsonReto = JSON.stringify(reto);
             reto.data = jsonReto;
             reto.montoPremio = reto.montoPremio.toFixed(2);
             console.log("aceptado",reto.aceptado);
             if (reto.aceptado && reto.activo){
                objectMyCards.push(reto);
                //insertMyCard(reto);
              }else if(reto.activo){
                insertOtherCard(reto);
                objectToSortIn.push(reto);
              }
              console.log("el i2 ",i);
              console.log("el i2 ",keys.length-1);
              if (i == keys.length-1) {
                console.log("el i ",i);
                console.log("el i ",keys.length-1);

                insertTopCard(objectToSortIn);
              }
      }
      insertMyCard(objectMyCards);
  }

  function insertOtherCard(objectReto){

    objectReto.data=objectReto.data.replace(/'/g,"");

    html = htmlTarjetaOriginal+"";
    var extrasHtml =  ""
    var extra = objectReto.extras;
    var content = document.createElement("div");
        content.setAttribute("class","extraContent");
    var text = document.createElement("p");
        text.setAttribute("class","text-in-extra")
    var divContentIMG  = document.createElement("div");
    var divContentVideo = document.createElement("div");
        divContentVideo.setAttribute("class","videoContent");

    //SIN EXTRA
    if(typeof extra=="undefined"||extra==null||extra.length==0){
        objectReto.mostrarExtras="none";
        objectReto.removeExtra = "";
        $.each(objectReto,function(key,value){
        console.log(key);
        var regExp=new RegExp("{"+key+"}","g");
        html=html.replace(regExp,value);
      });
      $('#todos-retos').append(html);
    }else{
    //CON EXTRA
      objectReto.mostrarExtras="block";
      for (var i = 0; i < extra.length; i++) {
        if (extra[i].type == 1) {
            var imgArray = extra[i].content;
              //for (var j = 0; j < imgArray.length; j++) {
                j=0;

                var pTitle = document.createElement("p");
                var pTitleImagen = document.createElement("p");
                pTitle.setAttribute("class","content-extra");
                pTitleImagen.setAttribute("class","titulo-extra");
                pTitleImagen.innerHTML = "Imágen";
                pTitle.innerHTML = extra[i].descripcion;

                var img = document.createElement('img');
                    img.setAttribute("class","imgExtras");
                    img.setAttribute("src",imgArray[j]);
                    img.setAttribute("onclick",'showImg("'+imgArray[j]+'")');
                    divContentIMG.appendChild(img);

                var contentRight=document.createElement("div");
                contentRight.setAttribute("class","divExtraRight");
                contentRight.appendChild(pTitleImagen);
                contentRight.appendChild(pTitle);

                divContentIMG.appendChild(contentRight);
              //}
        }else if (extra[i].type == 2) {

             var cont = extra[i].content[0];
                var vidId = cont.split("=")[1];
                var imgV  = document.createElement("img");
                imgV.setAttribute("class","imgExtras");
                var pTitle = document.createElement("p");
                var pTitleVideo = document.createElement("p");
                var divDescripciones = document.createElement("div");
                pTitle.setAttribute("class","content-extra");
                divDescripciones.setAttribute("class","div-descripciones");
                pTitleVideo.setAttribute("class","titulo-extra");
                pTitleVideo.innerHTML = "Video"
                pTitle.innerHTML = extra[i].descripcion;
                imgV.setAttribute("src", 'http://img.youtube.com/vi/'+vidId+'/default.jpg');
                imgV.setAttribute("onClick", 'showVid("'+cont+'");');
                imgV.setAttribute("style", 'display: inline-block;');
                divContentVideo.appendChild(imgV);

                var contentRight=document.createElement("div");
                contentRight.setAttribute("class","divExtraRight");
                contentRight.appendChild(pTitleVideo);
                contentRight.appendChild(pTitle);

                divContentVideo.appendChild(contentRight);

      }else if (extra[i].type == 3) {
        text.innerHTML = extra[i].descripcion;
      }
      console.log("2sss",i);
      console.log("2sssw",extra.length - 1);
      if (i == extra.length-1) {
        var br = document.createElement(br);
        content.appendChild(text);
        content.appendChild(br);
        content.appendChild(divContentIMG);
        content.appendChild(br);
        content.appendChild(divContentVideo);
        content.appendChild(br);
        extrasHtml = content;
        objectReto.removeExtra = extrasHtml.innerHTML;
        $.each(objectReto,function(key,value){
          console.log(key);
            var regExp=new RegExp("{"+key+"}","g");
            html=html.replace(regExp,value);
          });
        $('#todos-retos').append(html);
      }

    }

  }
}

  function insertTopCard(objectToSortIn){
    $.each(sortRetosTop(objectToSortIn),function(){
        console.log("reto no agregado", this);
        html = htmlTarjetaOriginal+"";
        $.each(this,function(key,value){
              console.log(key);
                var regExp=new RegExp("{"+key+"}","g");
                html=html.replace(regExp,value);
              });
        $('#top-retos').append(html);
      });
  }


   function sortRetosTop(objectToSort){
     objectToSort.sort(function(a,b){
      return  b.aceptados  -  a.aceptados ;
    });
    return objectToSort;
   }

  function aceptarReto(id){
    var objectReto = $('#object'+id).data('reto');
    var fbid = objectReto.fabId;

    firebase.database().ref("Tiendas/"+idTienda+"/bolsaFabricante/"+fbid).once("value",function(snapshot){
      if (snapshot.val() ==  null) {
        firebase.database().ref("catalogos/fabricantes/"+fbid).once("value",function(database){
          var doFab = {};
          var objInsert = database.val();
          objInsert.saldo = 0;
          objInsert.ultTransaccion = "";
          doFab["Tiendas/"+idTienda+"/bolsaFabricante/"+fbid] = objInsert;
          firebase.database().ref().update(doFab);
          delete objectReto['id']
          delete objectReto['vigencia']

          objectReto.aceptado = true;
          console.log("para aceptar",objectReto);
          var doTrue = {};
          doTrue["Tiendas/"+idTienda+"/retos/"+id] = objectReto;
          firebase.database().ref().update(doTrue);
          var incrementAccept = firebase.database().ref("retosVm/"+id+"/aceptados");
          incrementAccept.transaction(function(currentRank) {
            return currentRank + 1;
          });
          var objectData = $('#object'+id).data('reto');
          objectData.id=id;
          objectData.data=JSON.stringify(objectData);
          console.log("daraaa",objectData);
          objectMyCards.push(objectData)
          insertMyCard(objectMyCards);
          closeAcceptReto(id);
        });
      }else{
        delete objectReto['id']
        delete objectReto['vigencia']

        objectReto.aceptado = true;
        console.log("para aceptar",objectReto);
        var doTrue = {};
        doTrue["Tiendas/"+idTienda+"/retos/"+id] = objectReto;
        firebase.database().ref().update(doTrue);
        var incrementAccept = firebase.database().ref("retosVm/"+id+"/aceptados");
        incrementAccept.transaction(function(currentRank) {
          return currentRank + 1;
        });
        var objectData = $('#object'+id).data('reto');
        objectData.id=id;
        objectData.data=JSON.stringify(objectData);

         if (typeof objectReto.oferdId != "undefined" && objectReto.oferdId > 0 ) {
            firebase.database().ref("Tiendas/"+idTienda+"/promociones/").orderByChild("oferdId").equalTo(objectData.oferdId).on("child_added",function(snapshotUpdate){
                 var key = snapshotUpdate.key;
                var updateReto = firebase.database().ref("Tiendas/"+idTienda+"/promociones/"+key+"/statusReto");
                updateReto .transaction(function(currentRank) {
                  return true;
                });
            });
       }
        console.log("daraaa",objectData);
        objectMyCards.push(objectData)
        insertMyCard(objectMyCards);
        closeAcceptReto(id);
      }
   });



  }

  function closeAcceptReto(id){
    $(".toastConfirmarAceptarReto"+id).fadeOut();
    setTimeout(function(){
      $("#toastRetoAgregado").fadeIn();
      setTimeout(function(){
        $("#toastRetoAgregado").fadeOut();
        $("."+id).remove();
      },2000);
    },500);
  }

  function closeAlertAcceptReto(id){
    $(".toastConfirmarAceptarReto"+id).fadeOut();

  }
  function alertAcceptReto(id){
    $(".toastConfirmarAceptarReto"+id).fadeIn();
  }
  function alertRemoveReto(id){
    $(".toastConfirmarEliminarReto"+id).fadeIn();
  }
  function closeAlertRemoveReto(id){
    $(".toastConfirmarEliminarReto"+id).fadeOut ();
  }
  function removeReto(id){
      $("."+id).remove();
      $(".toastConfirmarEliminarReto"+id).fadeOut();
      var inActive = firebase.database().ref("Tiendas/"+idTienda+"/retos/"+id+"/activo");
      inActive.transaction(function(currentActive) {
        return false;
      });

      var doValidation = firebase.database().ref("Tiendas/"+idTienda+"/retos/"+id+"/status");
      doValidation.transaction(function(currentRank) {
        return 5;
      });
  }

function closeAlertEnviarQueja(){
  $('#toastConfirmarEnviarQueja').fadeOut();
  $('#modal-queja').modal('show');


}
function modalImg(src){
  document.getElementById('modal-show-img').setAttribute("src",src);
    $('#modal-imagen-val').modal('show');
}

function confirmAlertQueja(){
  var src = $("#imgEvidencia").attr("src");
  console.log("srcc",src);
  $('#toastConfirmarEnviarQueja').fadeOut();
  var fabricante = $('#modalNfabricante').val();
  var vendedor = $('#modalVFabricante').val();
  var reto = $('#modalRetoVMFabricante').val();
  //var otro = $('#modalOtroFabricante').val();
  var descripcion = $('#modalDescripcionFabricante').val();

  if (fabricante == "" || vendedor == "" || reto == ""   || descripcion == "") {

          //$('#modal-validarVenta').modal('show');
          toast("Campos Invalidos",2000);
          return;
    }
  if (fabricante == "" || vendedor == "" || reto == ""   || descripcion == "" || src=="") {//TODO agregar validacion foto
    //$('#modal-queja').modal('show');
    toast("Imagen vacia",2000);
    return;
  }
  $('#modal-queja').modal('hide');


  $('#toastConfirmarEnviarQueja').fadeIn();
}

function modalQueja(nombreFabricante,idFabricante){
    cleanModalsReto();

    $('#modal-queja').modal('show');
    $('#modalNfabricante').val(nombreFabricante);
    $('#modalNfabricante').data("idfabricante",idFabricante);
    /*$('#modalVFabricante').val("");
    $('#modalRetoVMFabricante').val("");
    $('#modalOtroFabricante').val("");
    $('#modalDescripcionFabricante').val("");*/
}
function fotoEvidencia(){
  cordova.plugins.diagnostic.requestCameraAuthorization(function(status){
    var options = {
          quality: 100,
          destinationType: Camera.DestinationType.DATA_URL,
          sourceType: Camera.PictureSourceType.CAMERA,
          mediaType: Camera.MediaType.CAMERA,
          encodingType: Camera.EncodingType.JPEG,
          targetWidth: 700,
          targetHeight: 700,
          saveToPhotoAlbum: false,
          correctOrientation: true
      };
    try{
      navigator.camera.getPicture(function(data){
        $('#imgEvidencia').attr("src","data:image/jpeg;base64," +data);

        if (device.platform == "Android" || device.platform == "android") {
          url2Base64('#imgEvidencia',data);
        }
      },
       function(err){
         console.log("err")
       }, options);
    }catch(err){
      console.log("·errr",err);
    }
  }, function(){
      $scope.messageShow("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > AppD00 > Permisos.");
  });
}

  function solicitarDescargaApp(){

    var telefono=$("input#telefonoDescargaApp").val();

    //TODO validar numero

    var d=new Date();

    var anio=d.getFullYear();
    var mes=d.getMonth()+1;
    mes=mes>9?mes:"0"+mes;
    var dia=d.getDate();
    dia=dia>9?dia:"0"+dia;
    var hora=d.getHours();
    hora=hora>9?hora:"0"+hora;
    var minutos=d.getMinutes();
    minutos=minutos>9?minutos:"0"+minutos;
    var segundos=d.getSeconds();
    segundos=segundos>9?segundos:"0"+segundos;

    obj={
      "claveFormato" : "9",
      "fechaEnvio" : anio+"-"+mes+"-"+dia+" "+hora+":"+minutos+":"+segundos,
      "idTienda" : "",
      "info" : "{}",
      "modulo" : "Retos",
      "movilId" : "",
      "referencia" : telefono,
      "status" : 1,
      "tipoEnvio" : 2
    }

    var nodo= {};
    var newPostKey = firebase.database().ref().child('/envioMensajeria/').push().key;
    nodo["/envioMensajeria/"+newPostKey] = obj;
    firebase.database().ref().update(nodo);

    $("#modal-descargarApp").modal("hide");

  }

  function fotoValidacionEjecucion(id){
    cordova.plugins.diagnostic.requestCameraAuthorization(function(status){
      if(angular.element(document.getElementById("trigger")).scope().isTPV){
        $("#modal-descargarApp").modal("show");
        return;
      }

        var dataValidation = $('#validacion'+id).data('objectreto');

        console.log("datavalidation",id);
        console.log("datavalidation",dataValidation);
        var options = {
              quality: 100,
              destinationType: Camera.DestinationType.DATA_URL,
              sourceType: Camera.PictureSourceType.CAMERA,
              mediaType: Camera.MediaType.CAMERA,
              encodingType: Camera.EncodingType.JPEG,
              targetWidth: 700,
              targetHeight: 700,
              saveToPhotoAlbum: false,
              correctOrientation: true
          };
          try{
            navigator.camera.getPicture(function(data){

              window.resolveLocalFileSystemURL(data,function(fileEntry){
                fileEntry.file(function(file){
                  var F=new FileReader();
                  F.onload=function(f){
                    data2=f.target.result;

                    s3UploadImagenReto(data2,function(url){
                      objectValidation = {};
                      objectValidation.fecha = getTimeStamp();
                      objectValidation.idReto = dataValidation.id;
                      objectValidation.tiendaId = idTienda;
                      objectValidation.imagen = url;
                      objectValidation.estatus = dataValidation.status;
                      objectValidation.tipoReto = dataValidation.tipoReto;
                      objectValidation.movilId = infoService.idUsuarioOrigen; ;

                      var insertNewValidation= {};
                      var newPostKey = firebase.database().ref().child('/avanceReto/').push().key;
                      insertNewValidation["/avanceReto/"+newPostKey] = objectValidation;
                      firebase.database().ref().update(insertNewValidation);

                      var doValidation = firebase.database().ref("Tiendas/"+idTienda+"/retos/"+id+"/status");
                      doValidation.transaction(function(currentRank) {
                        return 2;
                      });

                      //No permitir mas fotos en ejecucion
                      if(dataValidation.tipoReto==2){
                        $("#retoEjecucion-"+id).find(".progress").show();
                        $("#retoEjecucion-"+id).find(".progress-success").hide();
                        $("#retoEjecucion-"+id).find(".fotografiasEstante").hide();
                      }

                  },function(err){
                    console.log("error",err);
                  });

                };
                F.readAsDataURL(file);

              });
            });



          },
          function(err){
             console.log("err")
          }, options);
        }catch(err){
          console.log("·errr",err);
        }
    }, function(){
        $scope.messageShow("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > AppD00 > Permisos.");
    });
}

//cambios de DANO reto ejecucion - inicio
function fotoValidacionEjecucion2fases(id,fase,cantidadDias,fechaFin){
  cordova.plugins.diagnostic.requestCameraAuthorization(function(status){
    if(angular.element(document.getElementById("trigger")).scope().isTPV){
      $("#modal-descargarApp").modal("show");
      return;
    }


    var dataValidation = $('#validacion'+id).data('objectreto');

    console.log("datavalidation",id);
    console.log("datavalidation",dataValidation);

      var options = {
            quality: 100,
            destinationType: Camera.DestinationType.DATA_URL,
            sourceType: Camera.PictureSourceType.CAMERA,
            mediaType: Camera.MediaType.CAMERA,
            encodingType: Camera.EncodingType.JPEG,
            targetWidth: 700,
            targetHeight: 700,
            saveToPhotoAlbum: false,
            correctOrientation: true
        };

      try{
        navigator.camera.getPicture(function(data){
          window.resolveLocalFileSystemURL(data,function(fileEntry){
            fileEntry.file(function(file){
              var F=new FileReader();
              F.onload=function(f){
                data2=f.target.result;

                s3UploadImagenReto(data2,function(url){
            objectValidation = {};
            objectValidation.fecha = getTimeStamp();
            objectValidation.idReto = dataValidation.id;
            objectValidation.tiendaId = idTienda;
            objectValidation.imagen = url;
            objectValidation.estatus = dataValidation.status;
            objectValidation.tipoReto = dataValidation.tipoReto;
            objectValidation.movilId = infoService.idUsuarioOrigen;
            objectValidation.fase = fase;

            var insertNewValidation= {};
            var newPostKey = firebase.database().ref().child('/avanceReto/').push().key;
            insertNewValidation["/avanceReto/"+newPostKey] = objectValidation;
            firebase.database().ref().update(insertNewValidation);

            var doValidation = firebase.database().ref("Tiendas/"+idTienda+"/retos/"+id+"/status");
            doValidation.transaction(function(currentRank) {
              return 2;
            });

              if(fase == 1){
               var date = new Date();
               var res = date.setTime(date.getTime() + ((cantidadDias-1) * 24 * 60 * 60 * 1000));
               date = new Date();
               var dateF = new Date(res);

                firebase.database().ref("Tiendas/"+idTienda+"/retos/"+id+"/inicioReto").set(date.getFullYear()+"-"+(date.getMonth()+1)+"-"+date.getDate());
                firebase.database().ref("Tiendas/"+idTienda+"/retos/"+id+"/finalReto").set(dateF.getFullYear()+"-"+(dateF.getMonth()+1)+"-"+dateF.getDate());

                  var res = fechaFin.split("-");
                  var diaFin = new Date(res[0],(res[1]-1),res[2]);
                  var dif =diaFin.getTime() - dateF.getTime();

                  if(dif < 0){
                    firebase.database().ref("Tiendas/"+idTienda+"/retos/"+id+"/fechaFin").set(dateF.getFullYear()+"-"+(dateF.getMonth()+1)+"-"+dateF.getDate());
                  }

                $("#validacionFase1success"+id).show();
                $("#validacionFase1"+id).hide();
                $("#totalProgress"+id).width(100/cantidadDias+"%");
                $("#diaActual"+id).text("Día 1/"+cantidadDias);
              } else if(fase == 2){
                $("#validacionFase2success"+id).show();
                $("#validacionFase2"+id).hide();
              }

            },function(err){
              console.log("error",err);
            });

              };
              F.readAsDataURL(file);
            });
          });


         },
         function(err){
           console.log("err")
         }, options);
      }catch(err){
        console.log("·errr",err);
      }
    }, function(){
        $scope.messageShow("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > AppD00 > Permisos.");
    });
}
//cambios de DANO reto ejecucion - fin

function enviarQueja(urlFoto){//TODO cambiar a proceso de subida en success
  $('#toastConfirmarEnviarQueja').fadeOut();
  var fabricante = $('#modalNfabricante').val();
  var id=$('#modalNfabricante').data("idfabricante");
  var vendedor = $('#modalVFabricante').val();
  var reto = $('#modalRetoVMFabricante').val();
  //var otro = $('#modalOtroFabricante').val();
  var descripcion = $('#modalDescripcionFabricante').val();
  if (fabricante == "" || vendedor == "" || reto == ""   || descripcion == "" ) {//TODO agregar validacion foto
    alert("campos incompletos");
    $('#modal-queja').modal('show');
  }else{
    var objectQueja = {};
    objectQueja.fabId = id;//fabricante;
    objectQueja.tiendId = idTienda;
    objectQueja.movilId = infoService.idUsuarioOrigen;
    objectQueja.fecha = getTimeStamp();
    objectQueja.vendedor = vendedor;
    //objectQueja.tipo = "";
    //objectQueja.otro = otro;
    objectQueja.descripcion = descripcion;
    objectQueja.evidencia = urlFoto;
    objectQueja.status = true;
     var insertNewQueja = {};
    var newPostKey = firebase.database().ref().child('/quejas/').push().key;
    insertNewQueja["/quejas/"+newPostKey] = objectQueja;
    firebase.database().ref().update(insertNewQueja);
    //TODO hacer apartado para quejas
  }
}

function fotoFactura(){
  cordova.plugins.diagnostic.requestCameraAuthorization(function(status){
    var options = {
          quality: 75,
          destinationType: Camera.DestinationType.DATA_URL,
          sourceType: Camera.PictureSourceType.CAMERA,
          mediaType: Camera.MediaType.CAMERA,
          encodingType: Camera.EncodingType.JPEG,
          targetWidth: 400,
          targetHeight: 400,
          saveToPhotoAlbum: false,
          correctOrientation: true
      };
    try{
      navigator.camera.getPicture(function(data){
        console.log("success",data);
        $('#imgFactura').attr("src","data:image/jpeg;base64," +data);

        if (device.platform == "Android" || device.platform == "android") {
          url2Base64('#imgFactura',data);
        }
      },
       function(err){
         console.log("err",err);
       },options);
    }catch(ex){
      console.log("error fotho",ex);
    }

  }, function(){
      $scope.messageShow("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > AppD00 > Permisos.");
  });
}

function url2Base64(id,url){
  window.resolveLocalFileSystemURL(url,function(fileEntry){
    fileEntry.file(function(file){
      var F=new FileReader();
      F.onload=function(f){
        $(id).attr("src",f.target.result);
      };
      F.readAsDataURL(file);
    });
  });
}

function fotoFacturaValidacion(idReto,tipoReto){
  cordova.plugins.diagnostic.requestCameraAuthorization(function(status){
    if(angular.element(document.getElementById("trigger")).scope().isTPV){
      $("#modal-descargarApp").modal("show");
      return;
    }

    $("#modal-validarVenta").data('idReto',idReto);
    $("#modal-validarVenta").data('tipoReto',tipoReto);
    var options = {
          quality: 75,
          destinationType: Camera.DestinationType.DATA_URL,
          sourceType: Camera.PictureSourceType.CAMERA,
          mediaType: Camera.MediaType.CAMERA,
          encodingType: Camera.EncodingType.JPEG,
          targetWidth: 400,
          targetHeight: 400,
          saveToPhotoAlbum: false,
          correctOrientation: true
      };
    try{
      navigator.camera.getPicture(function(data){
        console.log("data",data);
        $('#imgFacturaValidacion').attr("src","data:image/jpeg;base64," +data);

        if (device.platform == "Android" || device.platform == "android") {
          url2Base64('#imgFacturaValidacion',data);
        }
        //$('#imgFacturaValidacion').attr("src",data);
      },
       function(err){
         console.log("err",err)
       }, options);
    }catch(ex){
      console.log("error photo ",ex);
    }

    setTimeout(function(){
      $("#modal-validarVenta").modal('show');

    },1000);

    // $('#modal-validarVenta').data('dataReturn',idContainerData);
  }, function(){
      $scope.messageShow("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > AppD00 > Permisos.");
  });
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

function enviarPuntos(){
  var monto = parseInt($('#montoCanje').val());
  var idVendedor = $('#idVendedorCanje').val();
  var noFactura = $('#noFacturaCanje').val();
  var totalFactura = $('#totalFacturaCanje').val();
  //var montoMaximo = parseInt($('#montoCanje').data("puntos"));
  var fabId = parseInt($('#montoCanje').data("fabId"));
  var src = $("#imgFactura").prop("src");

  //
  firebase.database().ref("Tiendas/"+idTienda+"/bolsaFabricante/"+fabId+"/saldo").once("value", function(snapshot) {
   montoMaximo=snapshot.val();

    if (monto > montoMaximo) {
      //alert de monto mayor al permitido
      toast("Monto mayor al permitido",2000);
      return;
    }

     if (monto == "" || idVendedor == "" || noFactura == "" || totalFactura== "" || src == "" || parseInt(totalFactura) < 0) {
        //alert campos vacios
        toast("Campos Invalidos",2000);
        return;
     }else{
      $('#modal-usarPuntos').modal('hide');

       s3UploadImagenReto(src,function(data){
         //enviar informacion
         var objectDescuento = {};
         objectDescuento.fabId = fabId;
         objectDescuento.numVendedor = idVendedor;
         objectDescuento.numFactura = noFactura;
         objectDescuento.totalFactura = totalFactura;
         objectDescuento.fecha = getTimeStamp()
         objectDescuento.monto = monto;
         objectDescuento.movilId = infoService.idUsuarioOrigen
         objectDescuento.saldoAnterior = montoMaximo;
         objectDescuento.tiendaId = idTienda;
         objectDescuento.imagen = data;
         objectDescuento.tipo = 2;

         var montoActual = parseInt(montoMaximo) - parseInt(monto);
         var insertNewMovimiento = {};
         var newPostKey = firebase.database().ref().child('moviminetosBolsa').push().key;
         insertNewMovimiento["/moviminetosBolsa/"+newPostKey] = objectDescuento;
         firebase.database().ref().update(insertNewMovimiento);


         $('#'+fabId).html('Usar<hr style="margin:0;"/>$'+montoActual);
         $('#'+fabId).attr("onclick","modalUsarPuntos("+montoActual+",'"+fabId+"')");

          //MENSAJE
          var w=$("#compartirWhats"+fabId).attr("onclick");
          w=w.replace(/\$[0-9]+[.]{0,1}[0-9]*/g,"$"+montoActual);
          $("#compartirWhats"+fabId).attr("onclick",w);

          var e=$("#compartirEmail"+fabId).attr("onclick");
          e=e.replace(/\$[0-9]+[.]{0,1}[0-9]*/g,"$"+montoActual);
          $("#compartirEmail"+fabId).attr("onclick",e);


         var updateSaldo = firebase.database().ref("Tiendas/"+idTienda+"/bolsaFabricante/"+fabId+"/saldo");
         updateSaldo.transaction(function(currentRank) {
           return montoActual;
         });

       },function(err){
         toast("Algo salio mal con la imagen ",2000);
       });
     }
  //TODO la foto al s3 y obtener su url
  });
}

function actualizarMontoBolsaFabricante(obj){
  //leer
  firebase.database().ref("Tiendas/"+idTienda+"/bolsaFabricante/"+obj.fabId).once("value", function(snapshot) {
    var data=snapshot.val();

    //actualizar
    data.saldo=parseInt(obj.saldoAnterior)-parseInt(obj.monto);
    data.ultTransaccion=getTimeStamp();

    //escribir
    firebase.database().ref("Tiendas/"+idTienda+"/bolsaFabricante/"+obj.fabId).set(data);
  });
}

function modalValidarCompra(id,tipoReto,idContainerData){

  if(angular.element(document.getElementById("trigger")).scope().isTPV){
    $("#modal-descargarApp").modal("show");
    return;
  }

  cleanModalsReto();
    $('#modal-validarVenta').modal('show');
    $('#modal-validarVenta').data('idReto',id);
    $('#modal-validarVenta').data('tipoReto',tipoReto);
    $('#modal-validarVenta').data('dataReturn',idContainerData);

 }

 function enviarValidacion(url){

   var idReto = $('#modal-validarVenta').data('idReto');
    var tipoReto = $('#modal-validarVenta').data('tipoReto');
    var idContainerData =   $('#modal-validarVenta').data('dataReturn');
    console.log("sendData",idContainerData);
  //  var idVendedor = $('#idVendedorValidacion').val();
  //  var noFactura = $('#noFacturaValidacion').val();
   //var totalFactura = $('#totalFacturaValidacion').val();
   var cantidad=$('#cantidadValidacion').val();
   var URLfoto = url
    if ( cantidad== "") {
        toast("Campos Invalidos",2000);
          $('#modal-validarVenta').modal('show');

    }else{
      $('#checkSection'+idReto).empty();

       var objectValidacion = {};
       objectValidacion.idReto = idReto;
       objectValidacion.tiendaId = idTienda;
       objectValidacion.fecha =  getTimeStamp();
       objectValidacion.movilId = infoService.idUsuarioOrigen;
       objectValidacion.tipoReto = tipoReto;
      //  objectValidacion.numVendedor = idVendedor;
      //  objectValidacion.numFactura = noFactura;
       objectValidacion.imagen = URLfoto;
       objectValidacion.estatus=1;
       objectValidacion.cantidad=cantidad;
       objectValidacion.prodId=$("#retoCompra-"+idReto).data("prodid");

       console.log("objectValidacion",objectValidacion);

       var insertNewValidation = {};
       var newPostKey = firebase.database().ref().child('avanceReto').push().key;
       insertNewValidation["/avanceReto/"+newPostKey] = objectValidacion;
       firebase.database().ref().update(insertNewValidation);

       $("#addItem"+idReto).prop('disabled', false);


      //enviar informacion
      var incrementAccept = firebase.database().ref("Tiendas/"+idTienda+"/retos/"+idReto+"/status");
        incrementAccept.transaction(function(currentRank) {
        return 2;
      });////////////TODO///////////

      $("#retoCompra-"+idReto).find(".progress").show();
      $("#retoCompra-"+idReto).find(".progress-success").hide();
      //$("#retoCompra-"+idReto).find("button").hide();

    }
   //TODO la foto al s3 y obtener su url
 }

function showImg(url){
  $('#modalImageMuestra').hide();
  console.log("urls",url);
  $('#modalImageMuestra').attr("src",url);
  $('#modalImageMuestra').show();
  $('#modal-verImagen-extras').modal('show');

  var aux=$(".modal.in");
  aux.modal("hide");

  $('#modal-verImagen-extras').on('hidden.bs.modal', function () {
    aux.modal("show");
  });
}

function showVid(url){
  $('#modalVideoMuestra').attr("src",url)
  $('#modal-verVideos-extras').modal('show');

  var aux=$(".modal.in");
  aux.modal("hide");

  $('#modal-verVideos-extras').on('hidden.bs.modal', function () {
    aux.modal("show");
  });
}

function incrementarMontoCanje(){
  var valor=parseInt($("#montoCanje").val());
  var maximo=parseInt($('#montoCanje').data("puntos"));

  if(valor+1<maximo){
    valor+=1;
    $("#montoCanje").val(valor);
  }else{
    $("#montoCanje").val(maximo);
  }
}

function decrementarMontoCanje(){
  var valor=parseInt($("#montoCanje").val());

  if(valor-1>0){
    valor-=1;
    $("#montoCanje").val(valor);
  }else{
    $("#montoCanje").val(0);
  }
}


/*S3*/
function s3UploadImagenReto(file,success,error,folder){
  try{
    AWS.config.update({ accessKeyId: s3Config.accessKeyId, secretAccessKey: s3Config.secretAccessKey });
    var bucket = new AWS.S3({ params: { Bucket: s3Config.bucket } });

    //var aux=file.name.split("/");
    //var fileName=aux[aux.length-1];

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
      //ContentEncoding: 'base64',
      ContentType: 'image/jpeg',//file.type,
      Body: blob,
      ServerSideEncryption: 'AES256',
      ACL:'public-read'
    };

    bucket.putObject(params, function(err, data) {
      if(err) {
            error(err);
      }else {
            // Success!
            success(s3Config.url+s3Config.bucket+"/"+path);
      }
    }).on('httpUploadProgress',function(progress) {
      // Log Progress Information
      console.log(Math.round(progress.loaded / progress.total * 100) + '% done');
        });
  }catch(err){
    error(err);
  }
}

function sendQuejaWithImage(){
  var src = $("#imgEvidencia").prop("src");
  console.log("srcc",src);



  //var f = new File(src);
  s3UploadImagenReto(src,function(data){
    console.log("data",data);
    enviarQueja(data);
  },function(err){
    console.log("eerror",err);
  },"img/quejas/")
}


function sendValidationWithImage(){

  var src = $("#imgFacturaValidacion").attr("src");

  if(src==""){
    //$('#modal-validarVenta').modal('show');
    toast("Imagen vacia",2000);
    return;
  }

  // //
  // var idVendedor = $('#idVendedorValidacion').val();
  // var noFactura = $('#noFacturaValidacion').val();
  //var totalFactura = $('#totalFacturaValidacion').val();
  var cantidad=$('#cantidadValidacion').val();
  if (cantidad== "") {
    //$('#modal-validarVenta').modal('show');
    toast("Campos Invalidos",2000);
    return;
  }

  $('#modal-validarVenta').modal('hide');
  $('#toastConfirmarEnviarValidacion').fadeIn();

   s3UploadImagenReto(src,function(data){
     $('#toastConfirmarEnviarValidacion').fadeOut();
     enviarValidacion(data);
   },function(err){
    console.log("eerror",err);
  })
}

function getTimeStamp() {
       var now = new Date();
       return ( (now.getDate()) + '/' + (now.getMonth() + 1) + '/' + now.getFullYear() + " " + now.getHours() + ':'
                     + ((now.getMinutes() < 10) ? ("0" + now.getMinutes()) : (now.getMinutes())) + ':' + ((now.getSeconds() < 10) ? ("0" + now
                     .getSeconds()) : (now.getSeconds()))+"."+now.getMilliseconds());
}

/*CLEAN MODALS*/
function cleanModalsReto(){
  $(".modalV2-body input").val("");
  $(".modalV2-body textarea").val("");
  $(".modalV2-body textarea").text("");
  $(".modalV2-body img.imgPreview").prop("src","");
}

function showInfoInFab(id,type){

console.log("data",$("#masinfo"+type+id).data('retodata'));
var objetoReto = $("#masinfo"+type+id).data('retodata');

$("#modal-detalle-retos").empty();
var extrasHtml =  ""
var extra = objetoReto.extras;
var content = document.createElement("div");
    content.setAttribute("class","extraContent");
var text = document.createElement("p");
    text.setAttribute("class","text-in-extra")
var divContentIMG  = document.createElement("div");
var divContentVideo = document.createElement("div");
    divContentVideo.setAttribute("class","videoContent");
    if(typeof extra=="undefined"||extra==null||extra.length==0){
        objetoReto.mostrarExtras="none";
        objetoReto.removeExtra = "";

        $.get("includes/retos/detalleRetoFabricante.html",function(original){
          htmlDetalleFabricante = original.trim();

          var keys=Object.keys(objetoReto);

          for(var i=0;i<keys.length;i++){
          //$.each(objetoReto,function(key,value){
            //console.log(key);
            var regExp=new RegExp("{"+keys[i]+"}","g");
            htmlDetalleFabricante=htmlDetalleFabricante.replace(regExp,objetoReto[keys[i]]);
           //});
         }
         $("#modal-detalle-retos").append(htmlDetalleFabricante);
          $("#modal-descripcion-retos").modal('show');
        });

    }else{
//CON EXTRA
  objetoReto.mostrarExtras="block";
      for (var i = 0; i < extra.length; i++) {
        if (extra[i].type == 1) {
            var imgArray = extra[i].content;
              //for (var j = 0; j < imgArray.length; j++) {
                j=0;

                var pTitle = document.createElement("p");
                var pTitleImagen = document.createElement("p");
                pTitle.setAttribute("class","content-extra");
                pTitleImagen.setAttribute("class","titulo-extra");
                pTitleImagen.innerHTML = "Imagen";
                pTitle.innerHTML = extra[i].descripcion;

                var img = document.createElement('img');
                    img.setAttribute("class","imgExtras");
                    img.setAttribute("src",imgArray[j]);
                    img.setAttribute("onclick",'showImg("'+imgArray[j]+'")');
                    divContentIMG.appendChild(img);

                var contentRight=document.createElement("div");
                contentRight.setAttribute("class","divExtraRight");
                contentRight.appendChild(pTitleImagen);
                contentRight.appendChild(pTitle);

                divContentIMG.appendChild(contentRight);
              //}
        }else if (extra[i].type == 2) {

             var cont = extra[i].content[0];
                var vidId = cont.split("=")[1];
                var imgV  = document.createElement("img");
                imgV.setAttribute("class","imgExtras");
                var pTitle = document.createElement("p");
                var pTitleVideo = document.createElement("p");
                var divDescripciones = document.createElement("div");
                pTitle.setAttribute("class","content-extra");
                divDescripciones.setAttribute("class","div-descripciones");
                pTitleVideo.setAttribute("class","titulo-extra");
                pTitleVideo.innerHTML = "Video"
                pTitle.innerHTML = extra[i].descripcion;
                imgV.setAttribute("src", 'http://img.youtube.com/vi/'+vidId+'/default.jpg');
                imgV.setAttribute("onClick", 'showVid("'+cont+'");');
                imgV.setAttribute("style", 'display: inline-block;');
                divContentVideo.appendChild(imgV);

                var contentRight=document.createElement("div");
                contentRight.setAttribute("class","divExtraRight");
                contentRight.appendChild(pTitleVideo);
                contentRight.appendChild(pTitle);

                divContentVideo.appendChild(contentRight);

      }else if (extra[i].type == 3) {
        text.innerHTML = extra[i].descripcion;
      }
      console.log("2sss",i);
      console.log("2sssw",extra.length - 1);
      if (i == extra.length-1) {
        var br = document.createElement(br);
        content.appendChild(text);
        content.appendChild(br);
        content.appendChild(divContentIMG);
        content.appendChild(br);
        content.appendChild(divContentVideo);
        content.appendChild(br);
        extrasHtml = content;
        objetoReto.removeExtra = extrasHtml.innerHTML;

            $.get("includes/retos/detalleRetoFabricante.html",function(original){
              htmlDetalleFabricante = original.trim();

              var keys=Object.keys(objetoReto);

              for(var t=0;t<keys.length;t++){
              //$.each(objetoReto,function(key,value){
                //console.log(key);
                var regExp=new RegExp("{"+keys[t]+"}","g");
                htmlDetalleFabricante=htmlDetalleFabricante.replace(regExp,objetoReto[keys[t]]);
               //});
             }
             $("#modal-detalle-retos").append(htmlDetalleFabricante);
              $("#modal-descripcion-retos").modal('show');
            });
        }

      }
  }
}

function addNewItemVal(checkSection){
  if(angular.element(document.getElementById("trigger")).scope().isTPV){
    $("#modal-descargarApp").modal("show");
    return;
  }


  //  var  insert = $("#"+checkSection).data("additem");
   //
  //  if(insert){
     $("#"+checkSection).data("additem",false);
      $("#addItem"+$("#"+checkSection).data("id")).prop('disabled', true);
    var divSection =  document.createElement("div");
    divSection.setAttribute("class","itemVal");
    divSection.setAttribute("id","itemVal"+parseInt(document.getElementById(checkSection).childElementCount)+1);

        var pNumber = document.createElement("p");
        pNumber.setAttribute("class","number-check");
        pNumber.innerHTML = parseInt(document.getElementById(checkSection).childElementCount)+1;
        var pName = document.createElement("p");
        pName.setAttribute("class","name-check");
        pName.innerHTML = "Comprobante de Ticket";

        var imgChek = document.createElement("img");
        imgChek.setAttribute("src","img/icono_camara.svg" );
        var functionClick ="modalValidarCompra('"+$(checkSection).data("id")+"','"+$(checkSection).data("tipoReto")+"','itemVal"+(parseInt(document.getElementById(checkSection).childElementCount)+1)+")";
  console.log("peruebas",functionClick);
        imgChek.setAttribute("onclick","fotoFacturaValidacion('"+$("#"+checkSection).data("id")+"','"+$("#"+checkSection).data("treto")+"','itemVal"+(parseInt(document.getElementById(checkSection).childElementCount)+1)+"')");



        var genCheck = document.getElementById(checkSection);
        var genSeparator = document.createElement("hr");
        genSeparator.setAttribute("class","hr-to-separate");

        var div1 = document.createElement("div");
        div1.setAttribute("class","col-xs-2");
        var div2 = document.createElement("div");
        div2.setAttribute("class","col-xs-7");

        var div3 = document.createElement("div");
        div3.setAttribute("class","col-xs-3");

        div1.appendChild(pNumber);
        div2.appendChild(pName);
        div3.appendChild(imgChek)
        divSection.appendChild(genSeparator);

        divSection.appendChild(div1);
        divSection.appendChild(div2);
        divSection.appendChild(div3);
        genCheck.appendChild(divSection);
  //  }



}
