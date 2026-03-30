function deepLinkReceiver(object){
  switch (object) {
    case 'sales': window.location.href="#/sales"
      break;
    case 'retos':  window.location.href="#/retos"
      break;
    case 'inventario':  window.location.href="#/inventario"
      break;
    case 'mi-negocio':  window.location.href="#/mi-negocio-mosaico"
      break;
    case 'ofertas':  window.location.href="#/ofertas"
      break;
    case 'red-social':  window.location.href="#/red-vm"
      break;
    case 'chat-bot': window.location.href="#/chat-bot"
    break;
    default: window.location.href="#/home"
  }
  console.log("open the ",object);
}

function eventUrbanAirShip(eventName,eventValue){
    var event = {};
    event.name = eventName;
    event.value = eventValue;
  //  UAirship.addCustomEvent(event);
//   var event = {
//     "name": eventName,
//     "value": eventValue
// }
}


function addTagUrbanAirShip(tagName){
/*  UAirship.getTags(function (tags) {
    console.log(tags.indexOf(tagName) );
    if (tags.length > 0 && tags.indexOf(tagName) == -1 ) {
      tags.push(tagName);
      UAirship.setTags(tags, function () {
        console.log("taGG ADDED");
      });
    }else if(tags.indexOf(tagName) == -1){
      UAirship.setTags([tagName], function () {
        console.log("taGG ADDED");
      });
    }
  });*/

}