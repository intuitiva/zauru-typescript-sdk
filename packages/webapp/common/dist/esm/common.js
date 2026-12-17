"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.parsedObject = exports.sortByProperty = exports.labFormPatter = exports.labServicePattern = exports.getRandomNum = exports.CURRENCY_PREFIX = exports.truncateDecimals = exports.ZAURU_REGEX = exports.priceToText = exports.arrayToObject = exports.isNumeric = exports.toFixedIfNeeded = exports.formatTimeToTimePicker = exports.formatDateToDatePicker = exports.getFormattedDate = exports.parsedBaculoFormValue = exports.getPayeeInfoOptions = exports.getPayeeInfoIdOptions = exports.getPayeeFormated = exports.getDateAfterDays = exports.getTimePickerCurrentTime = exports.obtenerFechaActualConZonaHoraria = exports.getDatePickerCurrentDate = exports.stringDateToParsedUTCDate = exports.localDateToUSDate = exports.getStringFullDate = exports.getTodayMinutesDifference = exports.getTodayDaysDifference = exports.getStringDate = exports.getZauruDateByText = exports.getNewDateByFormat = exports.getFechaJuliana = exports.getBasketsSchema = exports.buildPurchaseOrderDetailsCostAttributes = exports.calculatePurchaseOrderFinancials = exports.resolveRejectionPercentageBase = exports.hasSuccessiveRejectionPercentage = exports.getRejectionPercentageLayers = exports.resolveRejectionPercentageLayers = exports.setRejectionPercentage = exports.getRejectionPercentage = exports.mergeJsonMemo = exports.stringifyJsonMemo = exports.parseJsonMemo = exports.DESTINOS_MUESTRA_OPTIONS = void 0;
exports.generateClientUUID = generateClientUUID;
exports.extractValueBetweenTags = extractValueBetweenTags;
exports.isJsonArray = isJsonArray;
exports.truncateText = truncateText;
exports.todayLongString = todayLongString;
exports.isToday = isToday;
exports.extractIdFromForm = extractIdFromForm;
exports.formatDateToUTC = formatDateToUTC;
exports.incrementString = incrementString;
exports.getParsedIdFromString = getParsedIdFromString;
exports.objectHasBinaryUpload = objectHasBinaryUpload;
exports.convertToFormData = convertToFormData;
exports.zauruRequestBody = zauruRequestBody;
exports.reduceAdd = reduceAdd;
exports.capitalLetter = capitalLetter;
exports.setSwallowedHttpErrorReporter = setSwallowedHttpErrorReporter;
exports.handlePossibleAxiosErrors = handlePossibleAxiosErrors;
exports.createPostgresUrl = createPostgresUrl;
exports.calculateTimeDifference = calculateTimeDifference;
exports.parseCode = parseCode;
const moment_1 = __importDefault(require("moment"));
require("moment-timezone");
const types_1 = require("@zauru-sdk/types");
const rejectionPercentageAdjustment_js_1 = require("./rejectionPercentageAdjustment.js");
const httpClientPolicy_js_1 = require("./httpClientPolicy.js");
exports.DESTINOS_MUESTRA_OPTIONS = [
    { label: "Microbiología", value: "microbiologa" },
    { label: "Residuos de plaguicidas", value: "residuos_de_plaguicidas" },
];
moment_1.default.locale("es");
// Helper function to parse JSON memo safely
const parseJsonMemo = (memo) => {
    if (memo == null || memo === "")
        return {};
    if (typeof memo === "object") {
        return memo;
    }
    try {
        return JSON.parse(memo);
    }
    catch (error) {
        console.log("Error parsing memo JSON:", error);
        return {
            qualityControlBaskets: memo.split(","),
        };
    }
};
exports.parseJsonMemo = parseJsonMemo;
const stringifyJsonMemo = (memo) => JSON.stringify(memo);
exports.stringifyJsonMemo = stringifyJsonMemo;
const mergeJsonMemo = (memo, patch) => (0, exports.stringifyJsonMemo)({ ...(0, exports.parseJsonMemo)(memo), ...patch });
exports.mergeJsonMemo = mergeJsonMemo;
const toFiniteNumber = (value) => {
    if (value == null || value === "")
        return undefined;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
};
/**
 * Reads rejection % from memo.rejectionPercentage.
 * Does not use purchase_orders.discount (monetary Baculo field).
 */
const getRejectionPercentage = (source) => {
    if (source == null || source === "")
        return 0;
    if (typeof source === "string") {
        return toFiniteNumber((0, exports.parseJsonMemo)(source).rejectionPercentage) ?? 0;
    }
    if (typeof source !== "object")
        return 0;
    const record = source;
    if (record.memo != null && record.memo !== "") {
        const fromMemo = toFiniteNumber((0, exports.parseJsonMemo)(record.memo).rejectionPercentage);
        if (fromMemo !== undefined)
            return fromMemo;
    }
    return toFiniteNumber(record.rejectionPercentage) ?? 0;
};
exports.getRejectionPercentage = getRejectionPercentage;
const setRejectionPercentage = (memo, percentage) => (0, exports.mergeJsonMemo)(memo, { rejectionPercentage: percentage });
exports.setRejectionPercentage = setRejectionPercentage;
const memoFromRejectionSource = (source) => {
    if (source == null || source === "")
        return {};
    if (typeof source === "string")
        return (0, exports.parseJsonMemo)(source);
    if (typeof source !== "object")
        return {};
    const record = source;
    if (record.memo != null && record.memo !== "") {
        return (0, exports.parseJsonMemo)(record.memo);
    }
    return (0, exports.parseJsonMemo)(record);
};
/**
 * User rejection layers (before automatic rules). Legacy memos without
 * `rejectionLayers` use the stored origin as additive and no successive rates.
 */
const resolveRejectionPercentageLayers = (memo, fallbackAdditive) => {
    const parsed = (0, exports.parseJsonMemo)(memo);
    if (parsed.rejectionLayers) {
        return (0, rejectionPercentageAdjustment_js_1.normalizeRejectionPercentageLayers)(parsed.rejectionLayers);
    }
    const origin = (0, rejectionPercentageAdjustment_js_1.resolveRejectionPercentageOrigin)(fallbackAdditive ?? (0, exports.getRejectionPercentage)(parsed), parsed.rejectionCalculations);
    return (0, rejectionPercentageAdjustment_js_1.normalizeRejectionPercentageLayers)({
        additive: origin,
        successive: [],
    });
};
exports.resolveRejectionPercentageLayers = resolveRejectionPercentageLayers;
const getRejectionPercentageLayers = (source) => (0, exports.resolveRejectionPercentageLayers)(memoFromRejectionSource(source));
exports.getRejectionPercentageLayers = getRejectionPercentageLayers;
const hasSuccessiveRejectionPercentage = (source) => (0, rejectionPercentageAdjustment_js_1.hasSuccessiveRejectionLayers)((0, exports.getRejectionPercentageLayers)(source));
exports.hasSuccessiveRejectionPercentage = hasSuccessiveRejectionPercentage;
/**
 * Rejection % of origin stored in the memo, ignoring the adjustment rules
 * already applied on top of it.
 */
const resolveRejectionPercentageBase = (memo) => (0, exports.resolveRejectionPercentageLayers)(memo).additive;
exports.resolveRejectionPercentageBase = resolveRejectionPercentageBase;
const roundMoney = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
const lineQuantity = (detail) => {
    const delivered = toFiniteNumber(detail.delivered_quantity) ??
        toFiniteNumber(detail.delivered);
    if (delivered != null && delivered > 0)
        return delivered;
    return (toFiniteNumber(detail.booked_quantity) ??
        toFiniteNumber(detail.booked) ??
        toFiniteNumber(detail.quantity) ??
        0);
};
/**
 * Header money for a purchase order: subtotal = qty × unit_cost.
 * Additive rates are summed first; successive rates then apply to the remainder.
 * Does not change unit cost. purchase_orders.discount is the monetary column.
 *
 * User layers (before rules) are returned as `rejectionLayers` for the memo.
 * Automatic rules add percentage points on the additive block only.
 * `rejectionPercentage` in the result is the effective % that was charged.
 */
const calculatePurchaseOrderFinancials = (input) => {
    const details = input.details ?? [];
    const subtotal = roundMoney(details.reduce((sum, detail) => {
        const unitCost = toFiniteNumber(detail.unit_cost) ?? 0;
        return sum + lineQuantity(detail) * unitCost;
    }, 0));
    const safeSubtotal = Number.isFinite(subtotal) ? subtotal : 0;
    const parsedMemo = (0, exports.parseJsonMemo)(input.memo);
    let userLayers = input.rejectionLayers
        ? (0, rejectionPercentageAdjustment_js_1.normalizeRejectionPercentageLayers)(input.rejectionLayers)
        : (0, exports.resolveRejectionPercentageLayers)(parsedMemo, toFiniteNumber(input.rejectionPercentage));
    if (input.rejectionApplication) {
        userLayers = (0, rejectionPercentageAdjustment_js_1.applyRejectionPercentageLayers)(userLayers, input.rejectionApplication);
    }
    const rejectionCalculations = input.rules
        ? (0, rejectionPercentageAdjustment_js_1.applyRejectionPercentageAdjustmentRules)(userLayers.additive, input.rules, input.ctx ?? { itemIds: [] })
        : undefined;
    const chargedLayers = {
        additive: rejectionCalculations?.finalPercentage ?? userLayers.additive,
        successive: userLayers.successive,
    };
    const rejectionPercentage = (0, rejectionPercentageAdjustment_js_1.computeEffectiveRejectionPercentage)(chargedLayers);
    return {
        subtotal: safeSubtotal,
        discount: rejectionPercentage !== 0 && safeSubtotal > 0
            ? roundMoney(safeSubtotal * (rejectionPercentage / 100))
            : 0,
        rejectionPercentage,
        rejectionLayers: userLayers,
        rejectionCalculations,
    };
};
exports.calculatePurchaseOrderFinancials = calculatePurchaseOrderFinancials;
/**
 * Nested attributes for Zauru: `cost` must be sent with `unit_cost`.
 * Baculo does not recalculate `purchase_order_details.cost` on save.
 */
const buildPurchaseOrderDetailsCostAttributes = (details, unitCostByDetailId) => {
    const attributes = {};
    let index = 0;
    for (const detail of details ?? []) {
        const id = toFiniteNumber(detail.id);
        const itemId = toFiniteNumber(detail.item_id);
        if (id == null || itemId == null)
            continue;
        const unitCost = unitCostByDetailId?.get(id) ?? toFiniteNumber(detail.unit_cost) ?? 0;
        attributes[String(index)] = {
            id,
            item_id: itemId,
            unit_cost: unitCost,
            cost: roundMoney(lineQuantity(detail) * unitCost),
        };
        index += 1;
    }
    return attributes;
};
exports.buildPurchaseOrderDetailsCostAttributes = buildPurchaseOrderDetailsCostAttributes;
/**
 * Obtener el objeto de canastas en base al memo
 * @param memo
 * @returns
 */
const getBasketsSchema = (memo) => {
    //Sacar conteo de canastas y su descripción de colores
    //ejemplo: vienen en un campo así: ["8-53311-VERDE","3-53315-ROSADA","4-53313-ROJA"]
    const jsonMemo = (0, exports.parseJsonMemo)(memo);
    const baskets = jsonMemo.qualityControlBaskets?.map((splited) => {
        const values = splited.split("-");
        return {
            total: Number(values[0]) ?? 0,
            id: Number(values[1]) ?? 0,
            color: values[2] ?? "Sin Canasta",
        };
    });
    return baskets ?? [];
};
exports.getBasketsSchema = getBasketsSchema;
function generateClientUUID() {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
        const r = (Math.random() * 16) | 0, v = c == "x" ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
}
/**
 * extractValueBetweenTags
 * @param input
 * @param tagName
 * @returns
 */
function extractValueBetweenTags(input, tagName) {
    const regex = new RegExp(`<${tagName}[^>]*>(.*?)<\\/${tagName}>`, "i");
    const match = input.match(regex);
    return match ? match[1] : "";
}
/**
 * isJsonArray
 * @param value
 * @returns
 */
function isJsonArray(value) {
    try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed);
    }
    catch (e) {
        return false;
    }
}
/**
 *
 * @param date Recibe el date en formato UTC
 */
const getFechaJuliana = (date) => {
    function getDaysInMonth(month) {
        return new Date(new Date().getFullYear(), month, 0).getDate();
    }
    const getNumberOfDays = (month, day) => {
        let numberOfDays = day;
        while (month > 0) {
            const temp = getDaysInMonth(month);
            numberOfDays += temp;
            month--;
        }
        return numberOfDays;
    };
    const dt = (0, moment_1.default)(date).toDate();
    const month = dt.getMonth();
    const day = getNumberOfDays(month, dt.getDate());
    return `${dt.getFullYear()}-${day}`;
};
exports.getFechaJuliana = getFechaJuliana;
/**
 * Convierte una fecha de tipo 25 de jul de 2022 a Date
 * @param date
 * @returns
 */
const getNewDateByFormat = (date) => {
    if (!date) {
        return new Date();
    }
    const date_parts = date.split(" ");
    const new_date = new Date(parseInt(date_parts[4]), types_1.MONTHS[date_parts[2]], parseInt(date_parts[0]));
    return new_date;
};
exports.getNewDateByFormat = getNewDateByFormat;
/**
 * Convierte una fecha de tipo 25 de jul de 2022 a YYYY-MM-DD
 * @param date
 * @returns
 */
const getZauruDateByText = (date) => {
    const newDate = (0, exports.getNewDateByFormat)(date);
    return (0, exports.getStringDate)(newDate);
};
exports.getZauruDateByText = getZauruDateByText;
/**
 * Convierte una fecha de tipo Date a YYYY-MM-DD
 * @param date
 * @returns
 */
const getStringDate = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDay();
    return `${year}-${month <= 9 ? `0${month}` : month}-${day <= 9 ? `0${day}` : day}`;
};
exports.getStringDate = getStringDate;
function truncateText(text, maxLength) {
    if (!text || !maxLength) {
        return "";
    }
    // Verificar si el texto es más largo que maxLength
    if (text.length > maxLength) {
        // Si es así, truncar el texto y agregar "..."
        return text.substring(0, maxLength - 3) + "...";
    }
    else {
        // Si no, devolver el texto completo
        return text;
    }
}
const getTodayDaysDifference = (date) => {
    // Crear el objeto de Moment para la fecha de creación
    const fechaCreacion = (0, moment_1.default)(date);
    // Crear el objeto de Moment para la fecha actual
    const ahora = (0, moment_1.default)();
    // Calcular la diferencia en días
    const diferencia = ahora.diff(fechaCreacion, "days");
    return diferencia;
};
exports.getTodayDaysDifference = getTodayDaysDifference;
const getTodayMinutesDifference = (date) => {
    // Crear el objeto de Moment para la fecha de creación
    const fechaCreacion = (0, moment_1.default)(date);
    // Crear el objeto de Moment para la fecha actual
    const ahora = (0, moment_1.default)();
    // Calcular la diferencia en minutos
    const diferencia = ahora.diff(fechaCreacion, "minutes");
    return diferencia;
};
exports.getTodayMinutesDifference = getTodayMinutesDifference;
/**
 * Convierte una fecha de tipo Date a DD-MM-YYY HH:mm:ss
 * @param date
 * @returns
 */
const getStringFullDate = (date) => {
    const hour = date.getHours();
    const minutes = date.getMinutes();
    const seconds = date.getSeconds();
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDay();
    return `${day <= 9 ? `0${day}` : day}-${month <= 9 ? `0${month}` : month}-${year} ${hour}:${minutes}:${seconds}`;
};
exports.getStringFullDate = getStringFullDate;
/**
 * Convierte una fecha de tipo DD/MM/YYYY a YYYY/MM/DD
 * @param dateStr
 * @returns
 */
const localDateToUSDate = (dateStr) => {
    const date = (0, moment_1.default)(dateStr, "DD/MM/YYYY");
    const newDateStr = date.format("YYYY/MM/DD");
    return newDateStr;
};
exports.localDateToUSDate = localDateToUSDate;
const stringDateToParsedUTCDate = (date) => {
    const issueDate = new Date(date);
    issueDate.setMinutes(issueDate.getMinutes() - 360);
    return issueDate;
};
exports.stringDateToParsedUTCDate = stringDateToParsedUTCDate;
/**
 * todayLongString
 * @param date
 * @returns
 */
function todayLongString(hours = false) {
    // Analiza la fecha y hora sin ajustes de zona horaria
    const issueDate = (0, moment_1.default)(new Date().toISOString());
    let formatString = "dddd, D [de] MMMM [de] YYYY";
    if (hours) {
        formatString += ", HH:mm a"; // Añade la hora en formato de 12 horas con AM/PM
    }
    // Formatea la fecha en el locale español
    return issueDate.locale("es").format(formatString);
}
function isToday(dateStr) {
    // Parsea la fecha dada y la fecha actual a inicio del día (00:00:00)
    const givenDate = (0, moment_1.default)(dateStr).startOf("day");
    const today = (0, moment_1.default)().startOf("day");
    // Compara si son iguales
    return givenDate.isSame(today);
}
const getDatePickerCurrentDate = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Los meses van de 0 a 11, por eso sumamos 1.
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};
exports.getDatePickerCurrentDate = getDatePickerCurrentDate;
const obtenerFechaActualConZonaHoraria = (zonaHoraria) => {
    const fecha = new Date();
    const opciones = {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        timeZone: zonaHoraria,
    };
    const fechaFormateada = new Intl.DateTimeFormat("es-ES", opciones).format(fecha);
    const [dia, mes, anio] = fechaFormateada.split("/");
    return `${anio}-${mes}-${dia}`;
};
exports.obtenerFechaActualConZonaHoraria = obtenerFechaActualConZonaHoraria;
const getTimePickerCurrentTime = () => {
    const date = new Date();
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
};
exports.getTimePickerCurrentTime = getTimePickerCurrentTime;
const getDateAfterDays = (daysAfterToday) => {
    const date = new Date();
    date.setDate(date.getDate() + daysAfterToday); // Agregamos el número de días a la fecha actual.
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};
exports.getDateAfterDays = getDateAfterDays;
const getPayeeFormated = (payee) => {
    if (!payee)
        return "-";
    return `${payee.id_number ? `<${payee.id_number}> ` : ""}${payee.tin ? `${payee.tin} | ` : ""}${payee.name}`.trim();
};
exports.getPayeeFormated = getPayeeFormated;
const getPayeeInfoIdOptions = (payees) => {
    return payees.map((x) => {
        return {
            label: `${x.id_number ? `<${x.id_number}> ` : ""}${x.tin ? `${x.tin} | ` : ""}${x.name}`.trim(),
            value: x.id,
            id: x.id,
        };
    });
};
exports.getPayeeInfoIdOptions = getPayeeInfoIdOptions;
const getPayeeInfoOptions = (payees) => {
    return payees.map((x) => {
        return {
            label: `${x.id_number ? `<${x.id_number}> ` : ""}${x.tin ? `${x.tin} | ` : ""}${x.name}`.trim(),
            value: `${x.id_number ? `<${x.id_number}> ` : ""}${x.tin ? `${x.tin} | ` : ""}${x.name}`.trim(),
            id: x.id,
        };
    });
};
exports.getPayeeInfoOptions = getPayeeInfoOptions;
const parsedBaculoFormValue = (value, config = {
    falseValue: "No",
    trueValue: "Si",
}) => {
    if (value === "false") {
        return config.falseValue;
    }
    else if (value === "true") {
        return config.trueValue;
    }
    else if (exports.DESTINOS_MUESTRA_OPTIONS.some((x) => x.value === value)) {
        return exports.DESTINOS_MUESTRA_OPTIONS.find((x) => x.value === value)?.label;
    }
    else if ((0, moment_1.default)(value, "YYYY-MM-DD", true).isValid()) {
        // Valida y convierte la fecha
        return (0, moment_1.default)(value).format("DD/MM/YYYY");
    }
    return capitalLetter(value);
};
exports.parsedBaculoFormValue = parsedBaculoFormValue;
function extractIdFromForm(s) {
    const match = s.match(/LAB_FORM_(\d+);/);
    if (match && match[1]) {
        return parseInt(match[1], 10);
    }
    return null;
}
/**
 * Formatea una fecha de tipo YYYY-MM-DD a 2023-08-07T20:56:00.540245
 * @param dateString
 * @returns
 */
function formatDateToUTC(dateString) {
    const date = new Date(dateString);
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const day = String(date.getUTCDate()).padStart(2, "0");
    const hours = String(date.getUTCHours()).padStart(2, "0");
    const minutes = String(date.getUTCMinutes()).padStart(2, "0");
    const seconds = String(date.getUTCSeconds()).padStart(2, "0");
    const milliseconds = String(date.getUTCMilliseconds()).padStart(3, "0");
    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}.${milliseconds}`;
}
/**
 * IMPORTANTE: Esta función está diseñada para funcionar solo en el lado del cliente.
 * Para renderizado del lado del servidor, utilice una función alternativa.
 *
 * Función para obtener la fecha formateada en español
 * @param dateString - Cadena de fecha opcional
 * @param withHours - Indica si se debe incluir la hora en el formato
 * @returns Fecha formateada en español
 */
const getFormattedDate = (dateString, withHours = true) => {
    let date;
    if (dateString) {
        // Detectar el formato de la fecha
        if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z?$/.test(dateString)) {
            // Formato ISO (UTC o local)
            if (dateString.endsWith("Z")) {
                // ISO con UTC (Z)
                date = new Date(dateString); // El constructor ya maneja UTC
            }
            else {
                // ISO sin UTC (hora local)
                date = new Date(dateString);
                // Ajustar a la hora local
                date = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
            }
        }
        else if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
            // Formato YYYY-MM-DD
            date = new Date(`${dateString}T00:00:00`); // Hora local
        }
        else if (/^\d{2}-\d{2}-\d{4}$/.test(dateString)) {
            // Formato DD-MM-YYYY
            const [day, month, year] = dateString.split("-");
            date = new Date(`${year}-${month}-${day}T00:00:00`); // Hora local
        }
        else if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateString)) {
            // Formato DD/MM/YYYY
            const [day, month, year] = dateString.split("/");
            date = new Date(`${year}-${month}-${day}T00:00:00`); // Hora local
        }
        else {
            throw new Error("Formato de fecha no reconocido");
        }
    }
    else {
        date = new Date(); // Fecha actual en hora local
    }
    const options = {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, // Obtiene la zona horaria del usuario
    };
    if (withHours) {
        options.hour = "numeric";
        options.minute = "numeric";
        options.second = "numeric";
        options.hour12 = false;
    }
    return new Intl.DateTimeFormat("es-ES", options).format(date);
};
exports.getFormattedDate = getFormattedDate;
const formatDateToDatePicker = (date) => {
    const year = date.getFullYear();
    const month = `0${date.getMonth() + 1}`.slice(-2); // Los meses van de 0 a 11, así que le sumamos 1
    const day = `0${date.getDate()}`.slice(-2);
    return `${year}-${month}-${day}`;
};
exports.formatDateToDatePicker = formatDateToDatePicker;
const formatTimeToTimePicker = (timeString) => {
    const [hours, minutes] = timeString.split(":").map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0); // Establecemos las horas y minutos, y reseteamos segundos y milisegundos
    return date;
};
exports.formatTimeToTimePicker = formatTimeToTimePicker;
const toFixedIfNeeded = (value) => {
    if (!value) {
        return value;
    }
    if (Number.isInteger(value)) {
        return value.toString().replace(".00", "");
    }
    const decimals = (value.toString().split(".")[1] || []).length;
    const decimal = decimals > 2 ? value.toFixed(2) : value.toString();
    return decimal.replace(".00", "");
};
exports.toFixedIfNeeded = toFixedIfNeeded;
const isNumeric = (value) => {
    return !isNaN(value) && !isNaN(parseFloat(value));
};
exports.isNumeric = isNumeric;
function incrementString(str) {
    // Encuentra la parte numérica de la cadena usando una expresión regular
    const match = str.match(/(\D*)(\d+)$/);
    if (!match) {
        throw new Error("Formato de cadena no válido");
    }
    const prefix = match[1];
    const numberPart = match[2];
    // Incrementa el número
    const incrementedNumber = parseInt(numberPart, 10) + 1;
    // Convierte el número incrementado de nuevo en una cadena y rellena con ceros
    const incrementedString = incrementedNumber
        .toString()
        .padStart(numberPart.length, "0");
    return prefix + incrementedString;
}
function getParsedIdFromString(inputString) {
    const regex = /<(\d+)>/; // Expresión regular para encontrar el número entre los corchetes
    const match = inputString.match(regex); // Buscar la coincidencia en el string
    let number = 0;
    if (match && match[1]) {
        number = parseInt(match[1]); // Convertir el número de string a entero
        //console.log(number); // Mostrar el número en la consola
    }
    else {
        console.log("No se encontró ningún número entre corchetes.");
    }
    return number;
}
const arrayToObject = (arr = [], options) => {
    return arr.reduce((acc, cur, idx) => {
        const tempVal = cur;
        if (options?.withOutId) {
            delete tempVal.id;
        }
        acc[idx.toString()] = tempVal;
        return acc;
    }, {});
};
exports.arrayToObject = arrayToObject;
const priceToText = (value) => {
    return Number(value)
        ?.toFixed(2)
        ?.replace(/\d(?=(\d{3})+\.)/g, "$&,");
};
exports.priceToText = priceToText;
function isBinaryUpload(value) {
    if (value == null || typeof value !== "object")
        return false;
    if (typeof File !== "undefined" && value instanceof File)
        return true;
    if (typeof Blob !== "undefined" && value instanceof Blob)
        return true;
    const candidate = value;
    return (typeof candidate.name === "string" &&
        candidate.name.length > 0 &&
        typeof candidate.size === "number" &&
        typeof candidate.arrayBuffer === "function");
}
function objectHasBinaryUpload(value) {
    if (isBinaryUpload(value))
        return true;
    if (Array.isArray(value))
        return value.some(objectHasBinaryUpload);
    if (value && typeof value === "object") {
        return Object.values(value).some(objectHasBinaryUpload);
    }
    return false;
}
function convertToFormData(obj) {
    const formData = new FormData();
    function appendFormData(data, root = "") {
        if (data && typeof data === "object" && !isBinaryUpload(data)) {
            for (const key in data) {
                if (data.hasOwnProperty(key)) {
                    if (root === "") {
                        // Append nested objects
                        if (data[key] != undefined && data[key] != null)
                            appendFormData(data[key], key);
                    }
                    else {
                        // Append data with namespaced keys for nested objects
                        if (data[key] != undefined && data[key] != null)
                            appendFormData(data[key], `${root}[${key}]`);
                    }
                }
            }
        }
        else {
            if (typeof File !== "undefined" && data instanceof File) {
                formData.append(root, data, data.name);
            }
            else if (typeof Blob !== "undefined" && data instanceof Blob) {
                formData.append(root, data, "upload");
            }
            else if (isBinaryUpload(data)) {
                formData.append(root, data, data.name);
            }
            else {
                formData.append(root, data);
            }
        }
    }
    appendFormData(obj);
    return formData;
}
/** JSON body, or multipart when the payload contains File/Blob uploads. */
function zauruRequestBody(payload, headers) {
    if (!objectHasBinaryUpload(payload)) {
        return { data: payload, headers };
    }
    const nextHeaders = { ...(headers ?? {}) };
    delete nextHeaders["Content-Type"];
    delete nextHeaders["Content-type"];
    delete nextHeaders["content-type"];
    if (headers && typeof headers === "object") {
        delete headers["Content-Type"];
        delete headers["Content-type"];
        delete headers["content-type"];
    }
    return { data: convertToFormData(payload), headers: nextHeaders };
}
exports.ZAURU_REGEX = {
    porcentaje: /^\d{1,2}(\.\d{1,2})?$/,
};
/**
 * Para hacer sumas en los reduce de arreglos enteros
 * @param accumulator
 * @param a
 * @returns
 */
function reduceAdd(accumulator, a) {
    return accumulator + a;
}
/**
 * Truncar decimales, ejemplo: truncateDecimals(43.434340934, 2) => 43.43
 * @param number
 * @param digits
 * @returns
 */
const truncateDecimals = function (number, digits) {
    const multiplier = Math.pow(10, digits), adjustedNum = number * multiplier, truncatedNum = Math[adjustedNum < 0 ? "ceil" : "floor"](adjustedNum);
    return truncatedNum / multiplier;
};
exports.truncateDecimals = truncateDecimals;
/**
 * PREFIX - QUEMADOS POR INDICACIONES DE SARTIP
 */
//TODO: Falta agregar los demás currencies
exports.CURRENCY_PREFIX = [
    { id: 1, code: "GTQ", prefix: "Q" },
    { id: 2, code: "USD", prefix: "$" },
    { id: 3, code: "LHN", prefix: "L" },
    { id: 12, code: "MXN", prefix: "$" },
];
const getRandomNum = () => {
    const randomNum = Math.random() * 10 + 1;
    return parseFloat(randomNum.toFixed(2));
};
exports.getRandomNum = getRandomNum;
//COMMONS DE LABORATORIO
exports.labServicePattern = /LAB_SERVICE_\d+;/g;
exports.labFormPatter = /LAB_FORM_\d+;/;
function capitalLetter(str = "") {
    if (str.length > 0) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
    return str;
}
const sortByProperty = (array, property) => {
    // Crear una copia del array
    const arrayCopy = [...array];
    return arrayCopy.sort((a, b) => {
        if (a[property] > b[property]) {
            return 1;
        }
        if (a[property] < b[property]) {
            return -1;
        }
        return 0;
    });
};
exports.sortByProperty = sortByProperty;
let swallowedHttpErrorReporter;
/**
 * The CloudWatch server logger registers here so timeouts swallowed by
 * {@link handlePossibleAxiosErrors} still reach `<APP_ENV>/server`.
 * `common` stays free of the AWS SDK.
 */
function setSwallowedHttpErrorReporter(reporter) {
    swallowedHttpErrorReporter = reporter;
}
function reportSwallowedHttpError(report) {
    if (!swallowedHttpErrorReporter)
        return;
    try {
        swallowedHttpErrorReporter(report);
    }
    catch {
        // Reporting must never break the HTTP helper.
    }
}
/**
 * Handle web app table actions and return a response with a consistent format.
 * @param action A function that returns a Promise of type T.
 * @param timeout Seconds for the whole callback. Omit to use the active
 *   HTTP client policy (25s by default). `false` disables the race so each
 *   HTTP call uses its own axios timeout.
 * @returns A Promise of AxiosUtilsResponse<T>.
 */
async function handlePossibleAxiosErrors(action, timeout) {
    const policyTimeout = (0, httpClientPolicy_js_1.getHttpClientPolicy)().actionTimeoutSeconds;
    const resolved = timeout === undefined ? policyTimeout : timeout;
    const seconds = resolved === false || resolved <= 0
        ? null
        : resolved ?? httpClientPolicy_js_1.DEFAULT_ACTION_TIMEOUT_SECONDS;
    try {
        if (seconds == null) {
            const result = await action();
            return { error: false, data: result };
        }
        let timer;
        try {
            const result = await Promise.race([
                action(),
                new Promise((_, reject) => {
                    timer = setTimeout(() => {
                        reject(Object.assign(new Error(`TIMEOUT:${seconds}s`), {
                            isTimeout: true,
                            timeoutSeconds: seconds,
                        }));
                    }, seconds * 1000);
                }),
            ]);
            return { error: false, data: result };
        }
        finally {
            if (timer)
                clearTimeout(timer);
        }
    }
    catch (error) {
        const isTimeout = error instanceof Error &&
            error.isTimeout === true;
        const userMsg = isTimeout
            ? `${error.message} (la consulta no terminó a tiempo)`
            : `Error message: ${error?.toString()}`;
        if (isTimeout) {
            reportSwallowedHttpError({ userMsg, timeout: true, error });
        }
        return {
            error: true,
            userMsg,
            timeout: isTimeout,
        };
    }
}
/**
 * createPostgresUrl
 * @param host
 * @param port
 * @param dbName
 * @param user
 * @param password
 * @param schema
 * @returns
 */
function createPostgresUrl(host = "localhost", port = "5432", dbName = "postgres", user = "postgres", password = "", schema = "public") {
    let authPart = user;
    if (password) {
        authPart += `:${password}`;
    }
    return `postgresql://${authPart}@${host}:${port}/${dbName}?schema=${schema}`;
}
const parsedObject = (obj) => {
    if (typeof obj === "bigint") {
        return obj.toString();
    }
    else if (obj instanceof Date) {
        return obj.toISOString();
    }
    else if (Array.isArray(obj)) {
        return obj.map(exports.parsedObject);
    }
    else if (obj !== null && typeof obj === "object") {
        return Object.fromEntries(Object.entries(obj).map(([key, value]) => [key, (0, exports.parsedObject)(value)]));
    }
    else {
        return obj;
    }
};
exports.parsedObject = parsedObject;
function calculateTimeDifference(timestamp) {
    const currentTime = (0, moment_1.default)();
    const inputTime = (0, moment_1.default)(timestamp, "YYYY-MM-DD HH:mm:ss");
    if (!inputTime.isValid()) {
        return { hours: 0, minutes: 0, label: `---` };
    }
    const duration = moment_1.default.duration(currentTime.diff(inputTime));
    const hours = Math.floor(duration.asHours());
    const minutes = Math.floor(duration.asMinutes()) % 60;
    return {
        hours: hours,
        minutes: minutes,
        label: `${hours > 0 ? `${hours} ${hours > 1 ? "horas" : "hora"}` : ""}${hours > 0 && minutes > 0 ? " y " : ""}${minutes > 0 ? `${minutes} ${minutes > 1 ? "minutos" : "minuto"}` : ""}.`,
    };
}
/**
 * Parses a code generated by createCode function to extract its components.
 *
 * @param {string} code - The code to parse.
 * @returns {Object} An object containing the parsed date and suffix (if any).
 * @property {Date} date - The date represented by the timestamp in the code.
 * @property {string | null} suffix - The suffix of the code, if present; otherwise null.
 *
 * @example
 * // Parsing a code without suffix
 * parseCode("1A2B3C4D");
 * // Returns { date: Date object, suffix: null }
 *
 * @example
 * // Parsing a code with suffix
 * parseCode("INV-1A2B3C4D");
 * // Returns { date: Date object, suffix: "INV" }
 */
function parseCode(code) {
    // Check if the code has a suffix
    const hasSuffix = code.includes("-") && isNaN(Number(code.split("-")[0]));
    const [suffixOrTimestamp, timestamp] = code.split("-");
    const dateTimestamp = hasSuffix ? timestamp : suffixOrTimestamp;
    const date = new Date(parseInt(dateTimestamp, 36) * 1000); // Convert the timestamp back to milliseconds
    return {
        date: date,
        suffix: hasSuffix ? suffixOrTimestamp : null, // Only return the suffix if it exists
    };
}
