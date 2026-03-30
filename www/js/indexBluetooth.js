/*
    SimpleSerial index.js
    Created 7 May 2013
    Modified 9 May 2013
    by Tom Igoe
*/
var db = "";
var barcode = "" ; 

var app = {
    //macAddress: "00:D0:17:4A:08:DC",  // get your mac address from bluetoothSerial.list
	macAddress: "00:1C:97:10:7E:ED",
    chars: "",

/*
    Application constructor
 */
    initialize: function() {
        this.bindEvents();
        console.log("Starting SimpleSerial app");
    },
/*
    bind any events that are required on startup to listeners:
*/
    bindEvents: function() {
        document.addEventListener('deviceready', this.onDeviceReady, false);
        connectButton.addEventListener('touchend', app.manageConnection, false);
    },

/*
    this runs when the device is ready for user interaction:
*/
    onDeviceReady: function() {
        // check to see if Bluetooth is turned on.
        // this function is called only
		//Creamos la base e iniciamos transacciones 
		db = window.openDatabase("Database", "1.0", "Cordova Demo", 200000);
		db.transaction(populateDB, errorCB, successCB);        
        
        //if isEnabled(), below, returns success:
        var listPorts = function() {
            // list the available BT ports:
            bluetoothSerial.list(
                function(results) {
                    app.display(JSON.stringify(results));
                },
                function(error) {
                    app.display(JSON.stringify(error));
                }
            );
        }

        // if isEnabled returns failure, this function is called:
        var notEnabled = function() {
            app.display("Bluetooth is not enabled.")
        }

         // check if Bluetooth is on:
        bluetoothSerial.isEnabled(
            listPorts,
            notEnabled
        );
    },
/*
    Connects if not connected, and disconnects if connected:
*/
    manageConnection: function() {

        // connect() will get called only if isConnected() (below)
        // returns failure. In other words, if not connected, then connect:
        var connect = function () {
            // if not connected, do this:
            // clear the screen and display an attempt to connect
            app.clear();
            app.display("Attempting to connect. " +
                "Make sure the serial port is open on the target device.");
            // attempt to connect:
            bluetoothSerial.connect(
                app.macAddress,  // device to connect to
                app.openPort,    // start listening if you succeed
                app.showError    // show the error if you fail
            );
            
        };

        // disconnect() will get called only if isConnected() (below)
        // returns success  In other words, if  connected, then disconnect:
        var disconnect = function () {
            app.display("attempting to disconnect");
            // if connected, do this:
            bluetoothSerial.disconnect(
                app.closePort,     // stop listening to the port
                app.showError      // show the error if you fail
            );
        };

        // here's the real action of the manageConnection function:
        bluetoothSerial.isConnected(disconnect, connect);
    },
/*
    subscribes to a Bluetooth serial listener for newline
    and changes the button:
*/
    openPort: function() {
        // if you get a good Bluetooth serial connection:
        app.display("Connected to: " + app.macAddress);
        // change the button's name:
        connectButton.innerHTML = "Disconnect";
        // set up a listener to listen for newlines
        // and display any new data that's come in since
        // the last newline:
        /*bluetoothSerial.subscribe('\b', function (data) {
            app.clear();
            alert(data);
        });*/
        //bluetoothSerial.readUntil('\n', function(data){alert("success: " + JSON.stringify(data));}, function(data){alert("error" + JSON.stringify(err));});
		db = window.openDatabase("Database", "1.0", "Cordova Demo", 200000);

        setInterval(function(){
	        bluetoothSerial.read(function (data) {
			    //alert(data.charCodeAt(data.length-1));
				if(data != ""){

					barcode = data;

					db.transaction(queryDBProduct, errorCB, querySuccessProduct);        					
					//queryDBProduct();
					//alert(data);
				}
			}, function (err) {
			    alert(err);
			});
        }, 300);
        
    },

/*
    unsubscribes from any Bluetooth serial listener and changes the button:
*/
    closePort: function() {
        // if you get a good Bluetooth serial connection:
        app.display("Disconnected from: " + app.macAddress);
        // change the button's name:
        connectButton.innerHTML = "Connect";
        // unsubscribe from listening:
        bluetoothSerial.unsubscribe(
                function (data) {
                    app.display(data);
                },
                app.showError
        );
    },
/*
    appends @error to the message div:
*/
    showError: function(error) {
        app.display(error);
    },

/*
    appends @message to the message div:
*/
    display: function(message) {
        var display = document.getElementById("message"), // the message div
            lineBreak = document.createElement("br"),     // a line break
            label = document.createTextNode(message);     // create the label

        display.appendChild(lineBreak);          // add a line break
        display.appendChild(label);              // add the message node
    },
/*
    clears the message div:
*/
    clear: function() {
        var display = document.getElementById("message");
        display.innerHTML = "";
    }
};      // end of app


///////////////////////////////////DB//////////////////////////////
// Wait for device API libraries to load
//
//document.addEventListener("deviceready", onDeviceReady, false);

// Populate the database
//
function populateDB(tx) {
	//alert("Populate");
    tx.executeSql('DROP TABLE IF EXISTS PRODUCTO');
    tx.executeSql('CREATE TABLE IF NOT EXISTS PRODUCTO (id unique, barcode, name, price)');
    tx.executeSql('INSERT INTO PRODUCTO (id, barcode, name, price) VALUES (1, "1200813747218", "Bonafont 600", "$12.50")');
    tx.executeSql('INSERT INTO PRODUCTO (id, barcode, name, price) VALUES (2, "1200813748239", "Mamut grande", "$5.00")');
}

// Query the database
//
function queryDB(tx) {
    tx.executeSql('SELECT * FROM PRODUCTO', [], querySuccess, errorCB);
}

//Function to get product from barcodes
// Query the database
//
function queryDBProduct(tx) {
	var newbarcode = ""
	for(i=0 ; i<barcode.length -2; i++){
		newbarcode+=barcode[i];
	}
	alert(newbarcode);
	alert('SELECT * FROM PRODUCTO where barcode = "'+newbarcode+'"');	
    tx.executeSql('SELECT * FROM PRODUCTO where barcode = "'+newbarcode+'"', [], querySuccessProduct, errorCB);
}

// Query the success callback
//
function querySuccess(tx, results) {
    alert("Returned rows = " + results.rows.length);
    //alert("Returned = " + results.rows.item(0).id);	
	for (var i=0; i<results.rows.length; i++){
        //alert("ID = " + results.rows.item(i).id + " name =  " + results.rows.item(i).name);
    }
    // this will be true since it was a select statement and so rowsAffected was 0
    if (!results.rowsAffected) {
        //alert('No rows affected!');
        return false;
    }
    
    // for an insert statement, this property will return the ID of the last inserted row
    //alert("Last inserted row ID = " + results.insertId);
}

// Query the success Product
//
function querySuccessProduct(tx, results) {
    //alert("Returned rows = " + results.rows.length);
    //alert("Returned = " + results.rows.item(0).id);	
    alert("Tu producto es:  ID = " + results.rows.item(0).id + " name =  " + results.rows.item(0).name);    
    var tabla = document.getElementById("prod_table");
    var fila = document.createElement("tr");
    
    var id = document.createElement("td");
    var id_desc = document.createTextNode(results.rows.item(0).id); 

    var code = document.createElement("td");
    var code_desc = document.createTextNode(results.rows.item(0).barcode); 
    
    var producto = document.createElement("td");
    var producto_desc = document.createTextNode(results.rows.item(0).name);     
    
    var precio = document.createElement("td");
    var precio_desc = document.createTextNode(results.rows.item(0).price);    
    
    id.appendChild(id_desc);
    code.appendChild(code_desc);
    producto.appendChild(producto_desc);
    precio.appendChild(precio_desc);
    
    fila.appendChild(id);
    fila.appendChild(code);
    fila.appendChild(producto);
    fila.appendChild(precio);    
    
    tabla.appendChild(fila);        
         
        
    // this will be true since it was a select statement and so rowsAffected was 0
    if (!results.rowsAffected) {
        //alert('No rows affected!');
        return false;
    }
    
    // for an insert statement, this property will return the ID of the last inserted row
    alert("Last inserted row ID = " + results.insertId);
}

// Transaction error callback
//
function errorCB(err) {
    //alert("Error processing SQL: "+ JSON.stringify(err));
    alert("Producto no registrado o no reconocido");
}

// Transaction success callback
//
function successCB() {
	alert("alert de success carnal ! ");
    var db = window.openDatabase("Database", "1.0", "Cordova Demo", 200000);
    db.transaction(queryDB, errorCB);
}

// device APIs are available
//
/*function onDeviceReady() {
    var db = window.openDatabase("Database", "1.0", "Cordova Demo", 200000);
    db.transaction(populateDB, errorCB, successCB);
}*/



