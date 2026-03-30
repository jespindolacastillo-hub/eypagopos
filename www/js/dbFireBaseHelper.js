
/**
 * Created by Fernando Barraza on 22/02/2017.
 */


//funcion llamada al crear la instacia de DBFireBase
var DBFireBase = function (fireBaseConfig) {
    if (!firebase.apps.length) {
        try{
            if (firebase.apps.length == 0){
                firebase.initializeApp(fireBaseConfig);
                firebase.auth().signInAnonymously()
                .then(() => {
                   console.log(".:Login firebase");
                })
                .catch((error) => {
                    var errorCode = error.code;
                    var errorMessage = error.message;
                    console.log(".:Error Login firebase",errorCode, errorMessage);
                });
            }
        }catch ( e ){
            console.log("Upss, Firebase error: "+ e)
        }
    }else{// si ya tenemos instancia hacemos nada.

    }
};


DBFireBase.prototype = {

    getNodeReference: function (urlBase) {
        return firebase.database().ref(urlBase);
    },
    updateNode: function (urlBase, newData) {
        return firebase.database().ref(urlBase).set(newData);
    },
    insertNode: function (urlBase, newData) {
        return firebase.database().ref(urlBase).push(newData);
    }

};