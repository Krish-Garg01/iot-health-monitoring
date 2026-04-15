import numpy as np
import skfuzzy as fuzz
from skfuzzy import control as ctrl


class FuzzyFeverFilter:
    def __init__(self):
        self.body_temp = ctrl.Antecedent(np.arange(35, 42, 0.1), 'body_temp')
        self.room_temp = ctrl.Antecedent(np.arange(15, 40, 0.1), 'room_temp')
        self.fever_risk = ctrl.Consequent(np.arange(0, 11, 1), 'fever_risk')
        
        self.body_temp['normal'] = fuzz.trimf(self.body_temp.universe, [36.0, 37.0, 37.5])
        self.body_temp['elevated'] = fuzz.trimf(self.body_temp.universe, [37.2, 37.8, 38.3])
        self.body_temp['high'] = fuzz.trimf(self.body_temp.universe, [38.0, 38.8, 39.5])
        self.body_temp['critically_high'] = fuzz.trimf(self.body_temp.universe, [38.5, 39.2, 41.0])
        
        self.room_temp['cold'] = fuzz.trimf(self.room_temp.universe, [15, 18, 21])
        self.room_temp['comfortable'] = fuzz.trimf(self.room_temp.universe, [20, 23, 26])
        self.room_temp['warm'] = fuzz.trimf(self.room_temp.universe, [25, 28, 31])
        self.room_temp['hot'] = fuzz.trimf(self.room_temp.universe, [30, 34, 39])
        
        self.fever_risk['normal'] = fuzz.trimf(self.fever_risk.universe, [0, 0, 2])
        self.fever_risk['environmental_warning'] = fuzz.trimf(self.fever_risk.universe, [2, 3.5, 5])
        self.fever_risk['clinical_warning'] = fuzz.trimf(self.fever_risk.universe, [4, 6, 8])
        self.fever_risk['critical_fever'] = fuzz.trimf(self.fever_risk.universe, [7, 8.5, 10])
        
        rule1 = ctrl.Rule(self.body_temp['normal'] & self.room_temp['comfortable'], 
                         self.fever_risk['normal'])
        rule2 = ctrl.Rule(self.body_temp['normal'] & self.room_temp['warm'], 
                         self.fever_risk['normal'])
        rule3 = ctrl.Rule(self.body_temp['normal'] & self.room_temp['hot'], 
                         self.fever_risk['normal'])
        
        rule4 = ctrl.Rule(self.body_temp['elevated'] & self.room_temp['comfortable'], 
                         self.fever_risk['clinical_warning'])
        rule5 = ctrl.Rule(self.body_temp['elevated'] & self.room_temp['warm'], 
                         self.fever_risk['environmental_warning'])
        rule6 = ctrl.Rule(self.body_temp['elevated'] & self.room_temp['hot'], 
                         self.fever_risk['environmental_warning'])
        
        rule7 = ctrl.Rule(self.body_temp['high'] & self.room_temp['comfortable'], 
                         self.fever_risk['critical_fever'])
        rule8 = ctrl.Rule(self.body_temp['high'] & self.room_temp['warm'], 
                         self.fever_risk['clinical_warning'])
        rule9 = ctrl.Rule(self.body_temp['high'] & self.room_temp['hot'], 
                         self.fever_risk['environmental_warning'])
        
        rule10 = ctrl.Rule(self.body_temp['critically_high'] & self.room_temp['comfortable'], 
                          self.fever_risk['critical_fever'])
        rule11 = ctrl.Rule(self.body_temp['critically_high'] & self.room_temp['warm'], 
                          self.fever_risk['critical_fever'])
        rule12 = ctrl.Rule(self.body_temp['critically_high'] & self.room_temp['hot'], 
                          self.fever_risk['critical_fever'])
        
        self.fever_ctrl = ctrl.ControlSystem([
            rule1, rule2, rule3, rule4, rule5, rule6,
            rule7, rule8, rule9, rule10, rule11, rule12
        ])
        
        self.fever_sim = ctrl.ControlSystemSimulation(self.fever_ctrl)
    
    def infer(self, body_temp: float, room_temp: float) -> tuple:
        body_temp = np.clip(body_temp, 35.1, 41.9)
        room_temp = np.clip(room_temp, 15.1, 39.9)
        
        self.fever_sim.input['body_temp'] = body_temp
        self.fever_sim.input['room_temp'] = room_temp
        
        try:
            self.fever_sim.compute()
            risk_score = self.fever_sim.output['fever_risk']
        except Exception as e:
            print(f"Fuzzy inference error: {e}")
            risk_score = 3.0
        
        if risk_score < 2:
            status = 'NORMAL'
        elif risk_score < 5:
            if body_temp > 38 and room_temp < 28:
                status = 'CRITICAL: Clinical Fever'
            else:
                status = 'WARNING: Environmental Heat'
        else:
            status = 'CRITICAL: Clinical Fever'
        
        return status, risk_score


def create_fuzzy_engine():
    return FuzzyFeverFilter()


def get_fever_status(body_temp: float, room_temp: float):
    engine = FuzzyFeverFilter()
    status, score = engine.infer(body_temp, room_temp)
    return status
