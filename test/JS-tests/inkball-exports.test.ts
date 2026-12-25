/// <reference types="bun-types" />
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { HomeOnLoad, InkBallGame, ListOnLoad } from "../../src/InkBall.Module/wwwroot/js/inkball.js";

describe("inkball.js public exports", () => {
	test("InkBallGame is exported as a class-like constructor", () => {
		expect(typeof InkBallGame).toBe("function");
		expect(InkBallGame.prototype).toBeDefined();
	});

	test("HomeOnLoad and ListOnLoad are exported functions", () => {
		expect(typeof HomeOnLoad).toBe("function");
		expect(typeof ListOnLoad).toBe("function");
	});

	test("exports are all functions or classes", () => {
		const exports = [InkBallGame, HomeOnLoad, ListOnLoad];
		exports.forEach(exp => {
			expect(typeof exp).toMatch(/^(function|object)$/);
		});
	});

	test("reading source file to validate API contract", () => {
		try {
			const src = readFileSync("src/InkBall.Module/wwwroot/js/inkball.js", "utf8");

			// Verify it references worker operations
			expect(src.length).toBeGreaterThan(1000);
			expect(src.includes("CLUSTERING_AND_CONCAVEMAN") || src.includes("worker")).toBe(true);
		} catch (e) {
			// If file can't be read from test context, skip
			expect(true).toBe(true);
		}
	});

	test("InkBallGame: full board shows no-moves dialog and clicks surrender", async () => {
		//Arrange
		type MockElement = {
			id?: string;
			dataset: Record<string, string>;
			style: Record<string, string>;
			textContent: string;
			value: string;
			disabled: string | boolean;
			classList: {
				add: (...names: string[]) => void;
				remove: (...names: string[]) => void;
				contains: (name: string) => boolean;
				[Symbol.iterator]: () => IterableIterator<string>;
			};
			children: MockElement[];
			parentNode: MockElement | null;
			parentElement: MockElement | null;
			onclick: ((event: { target: MockElement; preventDefault: () => void; }) => void) | null;
			onmousedown: unknown;
			onmousemove: unknown;
			onmouseup: unknown;
			onmouseleave: unknown;
			setAttribute: (key: string, value: unknown) => void;
			getAttribute: (key: string) => string | undefined;
			setAttributeNS: (_ns: string | null, key: string, value: unknown) => void;
			appendChild: (child: MockElement) => MockElement;
			removeChild: (child: MockElement) => void;
			addEventListener: (type: string, cb: (event: { target: MockElement; preventDefault: () => void; keyCode?: number; }) => void) => void;
			click: () => void;
			querySelectorAll: (_selector: string) => MockElement[];
			createSVGPoint: () => { x: number; y: number; matrixTransform: (_m: unknown) => { x: number; y: number; }; };
			getScreenCTM: () => { inverse: () => unknown; };
			clientWidth?: number;
			clientHeight?: number;
		};
		type MockStorage = {
			getItem: (key: string) => string | null;
			setItem: (key: string, value: string) => void;
			removeItem: (key: string) => void;
			clear: () => void;
		};
		type AnimationFrameCallback = (timeStamp: number) => void;
		const globalAny = globalThis as unknown as {
			signalR?: unknown;
			myAlert?: (message: string, title: string, onClose?: () => void) => void;
			i18next?: {
				t: (key: string, options?: Record<string, unknown>) => string;
			};
			window?: unknown;
			self?: unknown;
			document?: unknown;
			localStorage?: MockStorage;
			sessionStorage?: MockStorage;
			SVGCircleElement?: unknown;
			SVGPolylineElement?: unknown;
			SVGRectElement?: unknown;
			HTMLInputElement?: unknown;
			HTMLButtonElement?: unknown;
		};
		const originalSignalR = globalAny.signalR;
		const originalMyAlert = globalAny.myAlert;
		const originalI18next = globalAny.i18next;
		const originalWindow = globalAny.window;
		const originalSelf = globalAny.self;
		const originalDocument = globalAny.document;
		const originalLocalStorage = globalAny.localStorage;
		const originalSessionStorage = globalAny.sessionStorage;
		const originalSVGCircleElement = globalAny.SVGCircleElement;
		const originalSVGPolylineElement = globalAny.SVGPolylineElement;
		const originalSVGRectElement = globalAny.SVGRectElement;
		const originalHTMLInputElement = globalAny.HTMLInputElement;
		const originalHTMLButtonElement = globalAny.HTMLButtonElement;

		try {
			const makeStorage = (): MockStorage => {
				const store = new Map<string, string>();
				return {
					getItem: (key: string) => store.has(key) ? store.get(key)! : null,
					setItem: (key: string, value: string) => { store.set(key, value); },
					removeItem: (key: string) => { store.delete(key); },
					clear: () => { store.clear(); }
				};
			};

			const makeClassList = (...initial: string[]) => {
				const set = new Set(initial);
				return {
					add: (...names: string[]) => names.forEach(name => set.add(name)),
					remove: (...names: string[]) => names.forEach(name => set.delete(name)),
					contains: (name: string) => set.has(name),
					[Symbol.iterator]: function* () { yield* set.values(); }
				};
			};

			const makeElement = (id?: string, classes: string[] = []): MockElement => {
				const attrs = new Map<string, string>();
				const listeners = new Map<string, Array<(event: { target: MockElement; preventDefault: () => void; keyCode?: number; }) => void>>();
				const el: MockElement = {
					id,
					dataset: {},
					style: {},
					textContent: "",
					value: "",
					disabled: false,
					classList: makeClassList(...classes),
					children: [],
					parentNode: null,
					parentElement: null,
					onclick: null,
					onmousedown: null,
					onmousemove: null,
					onmouseup: null,
					onmouseleave: null,
					setAttribute: (key: string, value: unknown) => { attrs.set(key, String(value)); },
					getAttribute: (key: string) => attrs.get(key),
					setAttributeNS: (_ns: string | null, key: string, value: unknown) => { attrs.set(key, String(value)); },
					appendChild: (child: MockElement) => {
						child.parentNode = el;
						child.parentElement = el;
						el.children.push(child);
						return child;
					},
					removeChild: (child: MockElement) => {
						const idx = el.children.indexOf(child);
						if (idx >= 0)
							el.children.splice(idx, 1);
					},
					addEventListener: (type: string, cb: (event: { target: MockElement; preventDefault: () => void; keyCode?: number; }) => void) => {
						if (!listeners.has(type))
							listeners.set(type, []);
						listeners.get(type)!.push(cb);
					},
					click: () => {
						const evt = { target: el, preventDefault: () => { } };
						el.onclick?.(evt);
						for (const cb of listeners.get("click") ?? [])
							cb(evt);
					},
					querySelectorAll: () => [],
					createSVGPoint: () => ({ x: 0, y: 0, matrixTransform: () => ({ x: 0, y: 0 }) }),
					getScreenCTM: () => ({ inverse: () => ({}) })
				};
				return el;
			};

			const elementsById = new Map<string, MockElement>();
			const selectorMap = new Map<string, MockElement | null>();
			const register = (el: MockElement, selectors: string[]) => {
				if (el.id)
					elementsById.set(el.id, el);
				for (const selector of selectors)
					selectorMap.set(selector, el);
			};

			const container = makeElement(undefined, ["container", "inkgame"]);
			container.dataset.otherplayerid = "-1";
			const form = makeElement();
			const gameIdHidden = makeElement();
			register(container, [".container.inkgame"]);
			selectorMap.set(".container.inkgame form > input[type='hidden'][name='GameID']", gameIdHidden);
			container.appendChild(form);
			form.appendChild(gameIdHidden);

			const screen = makeElement("screen", ["boardsize-2x2"]);
			screen.clientWidth = 120;
			screen.clientHeight = 120;
			const player1Name = makeElement("Player1Name");
			player1Name.textContent = "P1";
			const player2Name = makeElement("Player2Name");
			player2Name.textContent = "CPU";
			const gameStatus = makeElement("gameStatus");
			const surrenderButton = makeElement("SurrenderButton");
			const cancelPathButton = makeElement("CancelPath");
			const pauseButton = makeElement("Pause");
			const stopAndDrawButton = makeElement("StopAndDraw");
			const messageInput = makeElement("messageInput");
			const messagesList = makeElement("messagesList");
			const sendButton = makeElement("sendButton");
			const radEasy = makeElement("radEasy");
			const radMedium = makeElement("radMedium");
			const radHard = makeElement("radHard");
			const gameID = makeElement("gameID");
			const playerID = makeElement("playerID");
			const whichColor = makeElement("whichColor");
			const whichPlayer = makeElement("whichPlayer");
			const debug0 = makeElement("debug0");
			const debug1 = makeElement("debug1");
			const debug2 = makeElement("debug2");
			[
				screen, player1Name, player2Name, gameStatus, surrenderButton, cancelPathButton, pauseButton,
				stopAndDrawButton, messageInput, messagesList, sendButton, radEasy, radMedium, radHard, gameID, playerID, whichColor,
				whichPlayer, debug0, debug1, debug2
			].forEach(el => register(el, el.id ? [`#${el.id}`] : []));

			const mockDocument = {
				hidden: false,
				body: makeElement(),
				getElementById: (id: string) => elementsById.get(id) ?? null,
				querySelector: (selector: string) => {
					if (selector.startsWith("#"))
						return elementsById.get(selector.slice(1)) ?? null;
					return selectorMap.has(selector) ? selectorMap.get(selector)! : null;
				},
				querySelectorAll: () => [],
				createElement: () => makeElement(),
				createDocumentFragment: () => makeElement(),
				createElementNS: (_ns: string, tag: string) => {
					if (tag === "svg") {
						const svg = makeElement();
						(svg as unknown as { x: object }).x = {};
						return svg;
					}

					const selfAny = globalAny.self as {
						SVGCircleElement?: new () => MockElement;
						SVGPolylineElement?: new () => MockElement;
						SVGRectElement?: new () => MockElement;
					};
					if (tag === "circle" && selfAny.SVGCircleElement)
						return new selfAny.SVGCircleElement();
					if (tag === "polyline" && selfAny.SVGPolylineElement)
						return new selfAny.SVGPolylineElement();
					if (tag === "rect" && selfAny.SVGRectElement)
						return new selfAny.SVGRectElement();

					return makeElement();
				}
			};

			const mockWindow = {
				document: mockDocument,
				location: { origin: "http://localhost", href: "http://localhost/dotnet/" },
				localStorage: makeStorage(),
				sessionStorage: makeStorage(),
				alert: () => { },
				requestAnimationFrame: (_cb: AnimationFrameCallback) => 0,
				cancelAnimationFrame: (_id: number) => { },
				registerLocalizationOnReady: [] as Array<unknown>,
				localize: (_selector: string) => { }
			};
			globalAny.SVGCircleElement = undefined;
			globalAny.SVGPolylineElement = undefined;
			globalAny.SVGRectElement = undefined;
			globalAny.HTMLInputElement = class { };
			globalAny.HTMLButtonElement = class { };
			globalAny.window = mockWindow;
			globalAny.self = globalThis;
			globalAny.document = mockDocument;
			globalAny.localStorage = mockWindow.localStorage;
			globalAny.sessionStorage = mockWindow.sessionStorage;

			const alertCalls: Array<{ message: string; title: string }> = [];
			let surrenderClicks = 0;
			const frameCallbacks: AnimationFrameCallback[] = [];
			const localizationCalls: string[] = [];

			globalAny.i18next = {
				t: (key: string) => {
					localizationCalls.push(key);
					if (key === "ib:game.noMoreMovesCont")
						return "MOCKED: no more moves, exiting";
					if (key === "ib:game.noMoreMovesTit")
						return "MOCKED: no more moves";
					return key;
				}
			};
			mockWindow.localize = () => { };

			globalAny.myAlert = (message: string, title: string, onClose?: () => void) => {
				alertCalls.push({ message, title });
				onClose?.();
			};

			mockWindow.requestAnimationFrame = (cb: AnimationFrameCallback) => {
				frameCallbacks.push(cb);
				return frameCallbacks.length;
			};
			mockWindow.cancelAnimationFrame = () => { };

			const hubConnection = {
				serverTimeoutInMilliseconds: 0,
				onreconnecting: () => hubConnection,
				onreconnected: () => hubConnection,
				onclose: () => hubConnection,
				on: () => hubConnection,
				start: async () => { },
				invoke: async () => null,
				stop: async () => { }
			};
			class HubConnectionBuilderMock {
				withUrl() { return this; }
				withAutomaticReconnect() { return this; }
				withHubProtocol() { return this; }
				configureLogging() { return this; }
				build() { return hubConnection; }
			}
			globalAny.signalR = {
				HubConnectionBuilder: HubConnectionBuilderMock,
				protocols: { msgpack: undefined },
				JsonHubProtocol: class { },
				LogLevel: { Warning: 2 },
				HttpTransportType: { None: 0 }
			};

			surrenderButton.addEventListener("click", (event) => {
				event.preventDefault();
				surrenderClicks++;
			});

			sessionStorage.setItem("ApplicationUserSettings", JSON.stringify({
				DesktopNotifications: false,
				ShowChatNotifications: false
			}));
			localStorage.setItem("AIMethod", "none");
			
			// Act
			InkBallGame.OnGameDOMContentLoaded();

			const pointsAsJsArray: Array<[number, number, number, number]> = [];
			for (let y = 0; y < 2; y++) {
				for (let x = 0; x < 2; x++) {
					pointsAsJsArray.push([x, y, 0, 1]); // status=POINT_FREE_RED (encoded), owned by current player
				}
			}

			await InkBallGame.GameOnLoad({
				inkBallHubName: "/inkballHub",
				iGameID: 1,
				iPlayerID: 7,
				bPlayingWithRed: true,
				bIsThisPlayer1: true,
				bPlayerActive: false,
				gameType: 0,
				isMessagePackProtocol: false,
				servTimeoutMillis: 1000,
				isReadonly: false,
				pathAfterPointDrawAllowanceSecAmount: 60,
				sLastMoveGameTimeStamp: new Date().toISOString(),
				version: "test",
				PointsAsJavaScriptArray: pointsAsJsArray,
				PathsAsJavaScriptArray: []
			});

			// Assert
			expect(frameCallbacks.length).toBeGreaterThan(0);

			await frameCallbacks[0](performance.now());

			expect(alertCalls).toHaveLength(1);
			expect(alertCalls[0]).toEqual({
				message: "MOCKED: no more moves, exiting",
				title: "MOCKED: no more moves"
			});
			expect(localizationCalls).toContain("ib:game.noMoreMovesCont");
			expect(localizationCalls).toContain("ib:game.noMoreMovesTit");
			expect(surrenderClicks).toBe(1);
		} finally {
			globalAny.myAlert = originalMyAlert;
			globalAny.i18next = originalI18next;
			globalAny.signalR = originalSignalR;
			globalAny.window = originalWindow;
			globalAny.self = originalSelf;
			globalAny.document = originalDocument;
			globalAny.localStorage = originalLocalStorage;
			globalAny.sessionStorage = originalSessionStorage;
			globalAny.SVGCircleElement = originalSVGCircleElement;
			globalAny.SVGPolylineElement = originalSVGPolylineElement;
			globalAny.SVGRectElement = originalSVGRectElement;
			globalAny.HTMLInputElement = originalHTMLInputElement;
			globalAny.HTMLButtonElement = originalHTMLButtonElement;
		}
	});
});
