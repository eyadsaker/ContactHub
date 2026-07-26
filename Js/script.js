// Global

var cashedFormElements = {
    contactImage: "",
    contactName: "",
    contactPhone: "",
    contactEmail: "",
    contactAddress: "",
    contactGroup: "",
    contactNotes: "",
    favoritecheckbox: "",
    emergencycheckbox: "",
}

var contactList = getFromLocalStorage()
if (contactList == null) {
    contactList = [];
} else {
    contactList = getFromLocalStorage();
}

var currentInput = undefined;


var formIsValid = true;


var currentImage = ''

var editId = null

// Helper Function 
function $(id) {
    return document.getElementById(id);
}


function sweetAlert(title, text, icon) {
    Swal.fire({
        title: title,
        text: text,
        icon: icon
    });
}


function toggleOverlay() {
    $('wrapperForm').classList.toggle("d-none");

}


function convertObjToArray() {
    return Object.keys(cashedFormElements)
}

function clear() {
    var formElements = convertObjToArray();

    for (var i = 0; i < formElements.length; i++) {
        var key = formElements[i];
        if (key == 'favoritecheckbox' || key == 'emergencycheckbox') {
            cashedFormElements[key].checked = false;
        } else {
            cashedFormElements[key].value = "";
        }
    }
    currentImage = ''
    editId = null
    $('userImage').classList.add('d-none')
    $('icon').classList.remove('d-none')
}

function getFromLocalStorage() {
    return JSON.parse(localStorage.getItem("contactList"));
}


function setFromLocalStorage(data) {
    localStorage.setItem("contactList", JSON.stringify(data));
}

// Validations 

function inlineValidations(el, key) {
    var regex;
    var inputIsValid;
    if (key == 'name') {
        regex = /^[a-zA-Z ]{2,50}$/;
        currentInput = key
        inputIsValid = regex.test(el.value.trim());

    } else if (key == 'email') {
        regex = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/
        currentInput = key
        inputIsValid = el.value.trim() == "" || regex.test(el.value);

    } else if (key == 'phone') {
        regex = /^(\+201|01|00201)[0125][0-9]{8}$/
        currentInput = key
        inputIsValid = regex.test(el.value)
    }


    if (inputIsValid) {
        el.nextElementSibling.classList.add("d-none");
    } else {
        el.nextElementSibling.classList.remove("d-none");
    }
    formIsValid = inputIsValid;




}



// Main Functions

function initFormElements() {
    var formElements = convertObjToArray();
    for (var i = 0; i < formElements.length; i++) {
        var key = formElements[i];
        cashedFormElements[key] = $(key);
    }
}

function addNewContact() {

    var nameRegex = /^[a-zA-Z ]{2,50}$/;
    var phoneRegex = /^(\+201|01|00201)[0125][0-9]{8}$/;
    var emailRegex = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/;

    var nameOk = nameRegex.test(cashedFormElements.contactName.value.trim());
    var phoneOk = phoneRegex.test(cashedFormElements.contactPhone.value.trim());
    var emailOk = cashedFormElements.contactEmail.value.trim() == "" || emailRegex.test(cashedFormElements.contactEmail.value.trim());

    formIsValid = nameOk && phoneOk && emailOk;

    if (formIsValid) {
        var formElements = convertObjToArray();
        var formData = {};
        for (var i = 0; i < formElements.length; i++) {
            var key = formElements[i];
            if (key == 'favoritecheckbox' || key == 'emergencycheckbox') {
                formData[key] = cashedFormElements[key].checked;
            } else {
                formData[key] = cashedFormElements[key].value;
            }
        }
        formData['contactImage'] = currentImage

        if (editId == null) {
            formData['id'] = Date.now().toString();
            contactList.push(formData);
        } else {
            for (var i = 0; i < contactList.length; i++) {
                if (contactList[i].id == editId) {
                    formData['id'] = editId;
                    contactList[i] = formData;
                }
            }
        }

        setFromLocalStorage(contactList);
        render();
        clear();
        toggleOverlay();
        sweetAlert("Success", "Contact added successfully!", "success");
    } else if (!nameOk) {
        sweetAlert(`Error`, `Error, the name is invalid`, `error`);
    } else if (!phoneOk) {
        sweetAlert(`Error`, `Error, the phone is invalid`, `error`);
    } else if (!emailOk) {
        sweetAlert(`Error`, `Error, the email is invalid`, `error`);
    } else {
        sweetAlert(`Error`, `Error, the form is invalid`, `error`);
    }




}

function deleteContact(id){
    var newList = []
    for (var i = 0; i < contactList.length; i++) {
        if (contactList[i].id != id) {
            newList.push(contactList[i])
        }
    }
    contactList = newList
    setFromLocalStorage(contactList);
    render();
}

function editContact(id) {
    for (var i = 0; i < contactList.length; i++) {
        if (contactList[i].id == id) {
            var contact = contactList[i]
            cashedFormElements.contactName.value = contact.contactName
            cashedFormElements.contactPhone.value = contact.contactPhone
            cashedFormElements.contactEmail.value = contact.contactEmail
            cashedFormElements.contactAddress.value = contact.contactAddress
            cashedFormElements.contactGroup.value = contact.contactGroup
            cashedFormElements.contactNotes.value = contact.contactNotes
            cashedFormElements.favoritecheckbox.checked = contact.favoritecheckbox == true || contact.favoritecheckbox == "true"
            cashedFormElements.emergencycheckbox.checked = contact.emergencycheckbox == true || contact.emergencycheckbox == "true"
            currentImage = contact.contactImage
            if (currentImage) {
                $('userImage').src = currentImage
                $('userImage').classList.remove('d-none')
                $('icon').classList.add('d-none')
            }
            editId = id
        }
    }
    toggleOverlay();
}

function toggleFavorite(id) {
    for (var i = 0; i < contactList.length; i++) {
        if (contactList[i].id == id) {
            contactList[i].favoritecheckbox = !(contactList[i].favoritecheckbox == true || contactList[i].favoritecheckbox == "true")
        }
    }
    setFromLocalStorage(contactList);
    render();
}

function toggleEmergency(id) {
    for (var i = 0; i < contactList.length; i++) {
        if (contactList[i].id == id) {
            contactList[i].emergencycheckbox = !(contactList[i].emergencycheckbox == true || contactList[i].emergencycheckbox == "true")
        }
    }
    setFromLocalStorage(contactList);
    render();
}



function render() {
    var contactData = getFromLocalStorage();
    if (contactData == null) {
        contactData = [];
    } else {
        contactData = getFromLocalStorage();
    }
    contactList = contactData

    var container = '';
    var favoritesCount = 0
    var emergencyCount = 0

    for (var i = 0; i < contactData.length; i++) {

        var isFav = contactData[i].favoritecheckbox == true || contactData[i].favoritecheckbox == "true"
        var isEmg = contactData[i].emergencycheckbox == true || contactData[i].emergencycheckbox == "true"

        if (isFav) favoritesCount++
        if (isEmg) emergencyCount++

        container += `
      <div class="col-12 col-sm-6">
        <article class="contact-card card-main h-100">
          <div class="contact-card-body">
            <div class="d-flex align-items-center gap-3">
              <div class="contact-avatar-wrap">
                <img
                  src=" ${contactData[i].contactImage}"
                  alt="Avatar of wde"
                  class="contact-avatar"
                />
                ${isFav ? `
                <span
                  class="contact-badge favorites-color"
                  title="Favorite"
                  aria-label="Favorite"
                >
                  <i class="fa-solid fa-star" aria-hidden="true"></i>
                </span>` : ``}
                ${isEmg ? `
                <span
                  class="contact-badge contact-badge-bottom emergency-color"
                  title="Emergency"
                  aria-label="Emergency"
                >
                  <i class="fa-solid fa-heart-pulse" aria-hidden="true"></i>
                </span>` : ``}
              </div>
              <div class="min-w-0 flex-grow-1">
                <h3 class="contact-name text-truncate">${contactData[i].contactName}</h3>
                <div class="contact-meta">
                  <span
                    class="contact-meta-icon text-primary bg-primary-subtle"
                    aria-hidden="true"
                  >
                    <i class="fa-solid fa-phone"></i>
                  </span>
                  <p class="text-secondary m-0 text-truncate">
                    ${contactData[i].contactPhone}
                  </p>
                </div>
              </div>
            </div>

            <div class="contact-info-list">
              <div class="contact-meta">
                <span
                  class="contact-meta-icon email-color email-bgColor"
                  aria-hidden="true"
                >
                  <i class="fa-solid fa-envelope"></i>
                </span>
                <p class="text-secondary m-0 text-truncate">
                  ${contactData[i].contactEmail}
                </p>
              </div>
              <div class="contact-meta">
                <span
                  class="contact-meta-icon text-success friends-bgcolor"
                  aria-hidden="true"
                >
                  <i class="fa-solid fa-location-dot"></i>
                </span>
                <p class="text-secondary m-0 text-truncate">
                  ${contactData[i].contactAddress}
                </p>
              </div>
            </div>

            <div class="contact-tags">
              <span class="contact-tag friends-bgcolor text-success">
                ${contactData[i].contactGroup}
              </span>
              ${isEmg ? `
              <span class="contact-tag contact-tag-emergency">
                <i class="fa-solid fa-heart-pulse" aria-hidden="true"></i>
                Emergency
              </span>` : ``}
            </div>
          </div>

          <div class="contact-card-actions bg-card-btm">
            <div class="contact-actions-left">
              <a href="tel:${contactData[i].contactPhone}" class="contact-action-btn card-call-bg" data-bs-toggle="tooltip" data-bs-placement="bottom" data-bs-title="Call" aria-label="Call wde">
                <i class="fa-solid fa-phone" aria-hidden="true"></i>
              </a>
              <a href="mailto:${contactData[i].contactEmail}" class="contact-action-btn card-mail-bg" data-bs-toggle="tooltip" data-bs-placement="bottom" data-bs-title="Email" aria-label="Email wde">
                <i class="fa-solid fa-envelope" aria-hidden="true"></i>
              </a>
            </div>
            <div class="contact-actions-right">
              <button
                type="button"
                onclick="toggleFavorite('${contactData[i].id}')"
                class="contact-action-btn btn star-btn"
                data-bs-toggle="tooltip"
                data-bs-placement="bottom"
                data-bs-title="Favorite"
                aria-label="Toggle favorite"
              >
                <i class="fa-${isFav ? 'solid' : 'regular'} fa-star" aria-hidden="true"></i>
              </button>
              <button
                type="button"
                onclick="toggleEmergency('${contactData[i].id}')"
                class="contact-action-btn btn heart-btn"
                data-bs-toggle="tooltip"
                data-bs-placement="bottom"
                data-bs-title="Emergency"
                aria-label="Toggle emergency"
              >
                <i class="fa-solid fa-heart-pulse" aria-hidden="true"></i>
              </button>
              <button
                type="button"
                onclick="editContact('${contactData[i].id}')"
                class="contact-action-btn btn pen-btn"
                data-bs-toggle="tooltip"
                data-bs-placement="bottom"
                data-bs-title="Edit"
                aria-label="Edit contact"
              >
                <i class="fa-solid fa-pen" aria-hidden="true"></i>
              </button>
              <button
                type="button"
                onclick="deleteContact('${contactData[i].id}')"
                class="contact-action-btn btn delete-btn"
                data-bs-toggle="tooltip"
                data-bs-placement="bottom"
                data-bs-title="Delete"
                aria-label="Delete contact"
              >
                <i class="fa-solid fa-trash" aria-hidden="true"></i>
              </button>
            </div>
          </div>
        </article>
      </div>`;
    }
    $('contactRow').innerHTML = container;

    renderSideLists();

    $('totalID').querySelector('p').innerHTML = contactData.length
    $('favoritestotal').querySelector('p').innerHTML = favoritesCount
    $('emergencytotal').querySelector('p').innerHTML = emergencyCount
    $('numofcontact').innerHTML = contactData.length + ' contacts'

}

function renderSideLists() {
    var favoritesContainer = ''
    var emergencyContainer = ''

    for (var i = 0; i < contactList.length; i++) {
        var isFav = contactList[i].favoritecheckbox == true || contactList[i].favoritecheckbox == "true"
        var isEmg = contactList[i].emergencycheckbox == true || contactList[i].emergencycheckbox == "true"

        if (isFav) {
            favoritesContainer += `
                <div class="side-contact-item" role="listitem">
                    <div class="favorite-card side-contact-card">
                        <div class="d-flex align-items-center gap-3 min-w-0 flex-grow-1">
                            <span class="side-avatar favorites-color text-white" aria-hidden="true">${contactList[i].contactName.charAt(0)}</span>
                            <div class="min-w-0">
                                <p class="fw-bold m-0 text-truncate side-contact-name">${contactList[i].contactName}</p>
                                <p class="text-secondary m-0 small text-truncate side-contact-phone">${contactList[i].contactPhone}</p>
                            </div>
                        </div>
                        <a href="tel:${contactList[i].contactPhone}" class="side-call-btn" aria-label="Call">
                            <i class="fa-solid fa-phone" aria-hidden="true"></i>
                        </a>
                    </div>
                </div>`
        }

        if (isEmg) {
            emergencyContainer += `
                <div class="side-contact-item" role="listitem">
                    <div class="emergency-card side-contact-card">
                        <div class="d-flex align-items-center gap-3 min-w-0 flex-grow-1">
                            <span class="side-avatar emergency-color text-white" aria-hidden="true">${contactList[i].contactName.charAt(0)}</span>
                            <div class="min-w-0">
                                <p class="fw-bold m-0 text-truncate side-contact-name">${contactList[i].contactName}</p>
                                <p class="text-secondary m-0 small text-truncate side-contact-phone">${contactList[i].contactPhone}</p>
                            </div>
                        </div>
                        <a href="tel:${contactList[i].contactPhone}" class="side-call-btn" aria-label="Call">
                            <i class="fa-solid fa-phone" aria-hidden="true"></i>
                        </a>
                    </div>
                </div>`
        }
    }

    $('favoritesRow').innerHTML = favoritesContainer
    $('emergencyRow').innerHTML = emergencyContainer
}

function convertToBase64() {
    var image = cashedFormElements.contactImage.files[0]
    $('icon').classList.remove('d-none')

    var fileReader = new FileReader();

    fileReader.onload = function () {
        currentImage = fileReader.result
        $('icon').classList.add('d-none')
        $('userImage').classList.remove('d-none')
        
        
        $('userImage').src = currentImage
    }

    fileReader.readAsDataURL(image);

}




window.onload = function () {
    initFormElements();
    render();
}