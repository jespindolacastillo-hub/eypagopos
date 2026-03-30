
function getCouponsObject(){
  getRefTiendas("cupones").once("value",function(snapshot){
    var value=snapshot.val()
    var keys = Object.keys(value);
    console.log("keys", keys);

      for(var i = 0; i< keys.length; i++){
          var cupon=value[keys[i]].campaniaId;
          console.log("cupon",cupon);
          getRefCampañas(cupon).once("value",function(snapshot){
            console.log("cupon",snapshot.val().fechaFin);
            console.log("cupon",snapshot.val().fechaInicio);
            console.log(inTime(snapshot.val().fechaInicio,snapshot.val().fechaFin));
            if (inTime(snapshot.val().fechaInicio,snapshot.val().fechaFin)) {

            }
          });
      }

  });
}


function inTime(fechaInicio,fechaFinal){
  var now = new Date();
  var startDate = new Date(fechaInicio);
  var endDate = new Date(fechaFinal);
  if (now>=startDate){
    if (now<endDate){
      return true;
      // console.log("esta en tiempo");
      // DocumentosCouch.guardarImagenDocumentoBanner(snapshot.val());

    }
  }else{
    return false;
  }
}

function getRefCampañas(id){
  return firebase.database().ref("campania/"+id);
}

function getRefTiendas(type){
  console.log("iduuuussuuuuaarrriiiooo",infoService.idTienda);
  return firebase.database().ref("Tiendas/"+idTienda+"/"+type);
}
