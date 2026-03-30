


function initFirebase(){
  try {
    if (firebase.apps.length == 0)
      firebase.initializeApp(fireBaseConfig);
  } catch(err) {
    console.log("err", err);
  }
}

var objectPublocidadId = [];
var keyGlobal = [];
function getPublicidades(){
	DocumentosCouch.banners=[];
	if(typeof infoService.idTienda=="undefined"||infoService.idTienda==null){
		setTimeout(getPublicidades,60000);
		return;
	}
	initFirebase();
	console.log("getPublicidades","!!!!!");
	console.log("infoService",infoService.idTienda);

  var publicidades = [];
  var transaccionesRef=getRefTiendas("publicidad").once("value",function(snapshot){
        if (snapshot.val().length > 0) {
          var keys = Object.keys(snapshot.val());
            keyGlobal = keys;
              for(var i = 0; i< keys.length; i++){
                  getRefTiendas("publicidad/"+keys[i]).once("value",function(snapshot){
                //  console.log("KEYS2",snapshot.val().campaniaId);
                  objectPublocidadId.push(snapshot.val().campaniaId);
                  });
                }

                doPublicidad(objectPublocidadId);
        }
      });

  return publicidades;
}

function getRefTiendas(type){
  console.log("iduuuussuuuuaarrriiiooo",infoService.idTienda);
  return firebase.database().ref("Tiendas/"+infoService.idTienda+"/"+type);
}
function getRefCampañas(id){
  return firebase.database().ref("campania/"+id);
}


function doPublicidad(publicidadIdArray){
  for(var i = 0; i < publicidadIdArray.length; i++){
    for (var j = 0; j < keyGlobal.length; j++) {
      // console.log("publicidad; "+i+" interno; "+j);
        //console.log("documento ",keyGlobal[j]);
      getRefCampañas(publicidadIdArray[i]+"/publicidad/"+keyGlobal[j]).once("value",function(snapshot){

        var p=snapshot.val();
        if(typeof p=="undefined"||p==null||typeof p.tipo=="undefined"||p.tipo==null){
        	return;
        }
        //console.log("AAA",p);
       if (snapshot.val().tipo == 1) {
			var now = new Date();
			var valuesStart=snapshot.val().fechaInicio.split("T")[0].split("-");
			var valuesEnd=snapshot.val().fechaFinal.split("T")[0].split("-");
			var startDate = new Date(valuesStart[0],(valuesStart[1]-1),valuesStart[2]);
			var endDate = new Date(valuesEnd[0],(valuesEnd[1]-1),valuesEnd[2]);
          if (now>=startDate){
            if (now<endDate){
	            console.log("esta en tiempo");
	            DocumentosCouch.guardarImagenDocumentoBanner(snapshot.val());

            }
          }
        }
      });

    }
  }
  console.log("getPublicidades",DocumentosCouch.banners.length);
  // setTimeout(function(){
  	// if(DocumentosCouch.banners.length==0){
  		// getPublicidades();
  	// }
  // },30000);
   objectPublocidadId = [];
   keyGlobal = [];
}


/*
DocumentosCouch.guardarImagenDocumentoBanner=function(documento){
  var onError=function(){
    DocumentosCouch.downloadImage(documento.rsc[0].path);
  };
  var onSuccess=function(fileEntry){
    DocumentosCouch.banners.push(fileEntry.toURL());
    DocumentosCouch.actualizarCarruselBanners();
  };
  window.resolveLocalFileSystemURL(cordova.file.dataDirectory + documento.rsc[0].path, onSuccess, onError);
};

DocumentosCouch.downloadImage=function(url){
  try{
    AWS.config.update({ accessKeyId: "YOUR_AWS_ACCESS_KEY_ID", secretAccessKey: "YOUR_AWS_SECRET_ACCESS_KEY" });
    var s3 = new AWS.S3();
    var params = {Bucket: 'content-spoc', Key: url};
    var src = s3.getSignedUrl('getObject', params);
    //console.log('The URL is', url);

    var fileTransfer = new FileTransfer();
    fileTransfer.download(src, cordova.file.dataDirectory + url,
      function(entry) {
      // if($location.path() == "/inventario"){
      //   console.log("Cambiando URLs");
      //   $("#img_product_modal").attr("src",storeImages + url);
      //   $scope.producto.path = storeImages + url;
      // }
        console.log("Imagen guardada en: ",cordova.file.dataDirectory + url);
      },
      function(err) {
        console.log("No se guardo imagen: "+err);
      });
  }catch(err){
    console.log(err.message);
  }
};



DocumentosCouch.actualizarCarruselBanners=function(){
  if(DocumentosCouch.banners.length>0){
    var html='<div id="carousel-example-generic2" class="carousel slide" data-ride="carousel"><div class="carousel-inner" role="listbox">';
    for(var i=0;i<DocumentosCouch.banners.length;i++){
      if(i==0){
        html+='<div class="item active">';
      }else{
        html+='<div class="item">';
      }
      html+='<img class="img-responsive center-block  banner_img" src="'+DocumentosCouch.banners[i]+'" alt="">';
      html+='</div>';
    }
      html+='</div></div>';
      $('#bannersSpoc').empty();
    $('#bannersSpoc').append(html);
    $('#carousel-example-generic2').carousel();
  }
};*/
